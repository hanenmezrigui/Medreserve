<?php
header('Content-Type: application/json');
$conn = new mysqli("localhost", "root", "", "medreserve");
if ($conn->connect_error) {
    echo json_encode(['success'=>false, 'message'=>'Erreur BDD']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);

$medecin_id = (int)($data['medecin_id'] ?? 0);
$start_datetime = $data['start_datetime'] ?? '';
$patient_name = $data['patient_name'] ?? '';
$patient_email = $data['patient_email'] ?? '';
$patient_telephone = $data['patient_telephone'] ?? '';
$reason = $data['reason'] ?? '';

if (empty($patient_name) || empty($patient_email) || empty($start_datetime) || $medecin_id <= 0) {
    echo json_encode(['success'=>false, 'message'=>'Champs obligatoires manquants']);
    exit;
}

$checkMed = $conn->prepare("SELECT id FROM medecins WHERE id = ?");
$checkMed->bind_param("i", $medecin_id);
$checkMed->execute();
$checkMed->store_result();
if ($checkMed->num_rows === 0) {
    echo json_encode(['success'=>false, 'message'=>'Médecin introuvable']);
    exit;
}

// Insérer le rendez-vous
$stmt = $conn->prepare("INSERT INTO appointments (patient_name, email, telephone, reason, start_datetime, medecin_id, status) VALUES (?, ?, ?, ?, ?, ?, 'confirmé')");
$stmt->bind_param("sssssi", $patient_name, $patient_email, $patient_telephone, $reason, $start_datetime, $medecin_id);
if ($stmt->execute()) {
    $new_rdv_id = $stmt->insert_id;
    
    // Détecter les conflits (même médecin, même date/heure)
    $check = $conn->prepare("SELECT id FROM appointments WHERE medecin_id = ? AND start_datetime = ? AND id != ?");
    $check->bind_param("isi", $medecin_id, $start_datetime, $new_rdv_id);
    $check->execute();
    $result = $check->get_result();
    if ($result->num_rows > 0) {
        $existing = $result->fetch_assoc();
        $existing_id = $existing['id'];
        // Créer un conflit
        $conflit = $conn->prepare("INSERT INTO conflits_rendez_vous (medecin_id, rendez_vous1_id, rendez_vous2_id, type_conflit, statut) VALUES (?, ?, ?, 'double_reservation', 'non_resolu')");
        $conflit->bind_param("iii", $medecin_id, $existing_id, $new_rdv_id);
        $conflit->execute();
    }
    
    $num = "MR-" . date('Y') . "-" . rand(100000, 999999);
    echo json_encode(['success'=>true, 'message'=>'Rendez-vous enregistré', 'reservation_num'=>$num]);
} else {
    echo json_encode(['success'=>false, 'message'=>'Erreur SQL : ' . $stmt->error]);
}
?>