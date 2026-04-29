<?php
header('Content-Type: application/json');
$conn = new mysqli("localhost", "root", "", "medreserve");
if ($conn->connect_error) {
    echo json_encode(['error'=>'BDD']);
    exit;
}

$medecin_id = (int)($_GET['medecin_id'] ?? 0);
$mois = (int)($_GET['mois'] ?? date('m'));
$annee = (int)($_GET['annee'] ?? date('Y'));

if ($medecin_id <= 0) {
    echo json_encode(['error'=>'ID médecin manquant']);
    exit;
}

// 1. Récupérer les horaires de travail du médecin
$horaires = [];
$stmt = $conn->prepare("SELECT day_of_week, is_enabled, start_time, end_time FROM working_hours WHERE medecin_id = ?");
$stmt->bind_param("i", $medecin_id);
$stmt->execute();
$result = $stmt->get_result();
while ($row = $result->fetch_assoc()) {
    $horaires[$row['day_of_week']] = [
        'is_enabled' => (bool)$row['is_enabled'],
        'start' => $row['start_time'],
        'end' => $row['end_time']
    ];
}

// 2. Récupérer les dates bloquées par ce médecin
$blocked_dates = [];
$stmt = $conn->prepare("SELECT start_date, end_date FROM blocked_dates WHERE medecin_id = ?");
$stmt->bind_param("i", $medecin_id);
$stmt->execute();
$result = $stmt->get_result();
while ($row = $result->fetch_assoc()) {
    $start = new DateTime($row['start_date']);
    $end = new DateTime($row['end_date']);
    $end->modify('+1 day');
    $interval = new DateInterval('P1D');
    $period = new DatePeriod($start, $interval, $end);
    foreach ($period as $dt) {
        $blocked_dates[] = $dt->format('Y-m-d');
    }
}

// 3. Récupérer les créneaux déjà réservés pour ce médecin
$reserved_slots = [];
$stmt = $conn->prepare("SELECT DATE(start_datetime) as date_rdv, TIME(start_datetime) as heure_rdv 
                        FROM appointments 
                        WHERE medecin_id = ? AND MONTH(start_datetime) = ? AND YEAR(start_datetime) = ?");
$stmt->bind_param("iii", $medecin_id, $mois, $annee);
$stmt->execute();
$result = $stmt->get_result();
while ($row = $result->fetch_assoc()) {
    $reserved_slots[] = $row['date_rdv'] . ' ' . $row['heure_rdv'];
}

// Retourner les données en JSON
echo json_encode([
    'horaires' => $horaires,
    'blocked_dates' => $blocked_dates,
    'reserved_slots' => $reserved_slots
]);
?>