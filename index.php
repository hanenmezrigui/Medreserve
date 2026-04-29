<?php
session_start();
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST');
header('Access-Control-Allow-Headers: Content-Type');

$host = 'localhost';
$dbname = 'medreserve';
$user = 'root';
$pass = '';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch(PDOException $e) {
    echo json_encode(['success'=>false, 'error'=>'Database connection failed: '.$e->getMessage()]);
    exit;
}

$medecin_id = $_SESSION['medecin_id'] ?? null;
if (!$medecin_id) {
    echo json_encode(['success'=>false, 'error'=>'Médecin non authentifié']);
    exit;
}

$action = $_GET['action'] ?? null;
$method = $_SERVER['REQUEST_METHOD'];

// ================= STATISTIQUES =================
if ($action === 'get_stats' && $method === 'GET') {
    $today = $_GET['today'];
    $week_start = $_GET['week_start'];
    $week_end = $_GET['week_end'];
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM appointments WHERE DATE(start_datetime)=? AND medecin_id = ?");
    $stmt->execute([$today, $medecin_id]);
    $todayCount = $stmt->fetchColumn();
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM appointments WHERE DATE(start_datetime) BETWEEN ? AND ? AND medecin_id = ?");
    $stmt->execute([$week_start, $week_end, $medecin_id]);
    $weekCount = $stmt->fetchColumn();
    echo json_encode(['success'=>true, 'todayCount'=>(int)$todayCount, 'weekCount'=>(int)$weekCount]);
    exit;
}

// ================= RENDEZ-VOUS =================
if ($action === 'get_appointments' && $method === 'GET') {
    $view = $_GET['view'];
    if ($view === 'day') {
        $date = $_GET['date'];
        $stmt = $pdo->prepare("SELECT id, patient_name, email, reason, status, start_datetime FROM appointments WHERE DATE(start_datetime)=? AND medecin_id = ? ORDER BY start_datetime");
        $stmt->execute([$date, $medecin_id]);
        $apps = $stmt->fetchAll(PDO::FETCH_ASSOC);
        foreach ($apps as &$a) {
            $a['start_time'] = date('H:i', strtotime($a['start_datetime']));
        }
        $block = $pdo->prepare("SELECT 1 FROM blocked_dates WHERE ? BETWEEN start_date AND end_date AND medecin_id = ? LIMIT 1");
        $block->execute([$date, $medecin_id]);
        echo json_encode(['success'=>true, 'date'=>$date, 'appointments'=>$apps, 'blockedInfo'=>$block->fetchColumn()]);
        exit;
    } elseif ($view === 'week') {
        $start = $_GET['start'];
        $end = $_GET['end'];
        $stmt = $pdo->prepare("SELECT id, patient_name, email, reason, status, start_datetime FROM appointments WHERE DATE(start_datetime) BETWEEN ? AND ? AND medecin_id = ?");
        $stmt->execute([$start, $end, $medecin_id]);
        $apps = $stmt->fetchAll(PDO::FETCH_ASSOC);
        $byDay = [];
        foreach ($apps as $a) {
            $day = date('Y-m-d', strtotime($a['start_datetime']));
            $a['start_time'] = date('H:i', strtotime($a['start_datetime']));
            $byDay[$day][] = $a;
        }
        $weekDays = [];
        $cur = new DateTime($start);
        for ($i=0;$i<7;$i++) {
            $weekDays[] = ['date'=>$cur->format('Y-m-d'), 'weekday'=>$cur->format('D')];
            $cur->modify('+1 day');
        }
        $blocked = [];
        $bl = $pdo->prepare("SELECT start_date, end_date FROM blocked_dates WHERE medecin_id = ?");
        $bl->execute([$medecin_id]);
        while ($row = $bl->fetch()) {
            $s = new DateTime($row['start_date']);
            $e = new DateTime($row['end_date']);
            $e->modify('+1 day');
            $interval = new DateInterval('P1D');
            $period = new DatePeriod($s, $interval, $e);
            foreach ($period as $dt) $blocked[] = $dt->format('Y-m-d');
        }
        echo json_encode(['success'=>true, 'weekDays'=>$weekDays, 'appointmentsByDay'=>$byDay, 'blockedDays'=>array_unique($blocked)]);
        exit;
    } elseif ($view === 'month') {
        $year = $_GET['year'];
        $month = $_GET['month'];
        $first = new DateTime("$year-$month-01");
        $last = clone $first; $last->modify('last day of this month');
        $stmt = $pdo->prepare("SELECT id, patient_name, email, reason, status, start_datetime FROM appointments WHERE DATE(start_datetime) BETWEEN ? AND ? AND medecin_id = ?");
        $stmt->execute([$first->format('Y-m-d'), $last->format('Y-m-d'), $medecin_id]);
        $apps = $stmt->fetchAll(PDO::FETCH_ASSOC);
        $appMap = [];
        foreach ($apps as $a) {
            $d = date('Y-m-d', strtotime($a['start_datetime']));
            $appMap[$d][] = $a;
        }
        $blockMap = [];
        $cur = clone $first;
        while ($cur <= $last) {
            $d = $cur->format('Y-m-d');
            $bl = $pdo->prepare("SELECT 1 FROM blocked_dates WHERE ? BETWEEN start_date AND end_date AND medecin_id = ? LIMIT 1");
            $bl->execute([$d, $medecin_id]);
            if ($bl->fetchColumn()) $blockMap[$d] = true;
            $cur->modify('+1 day');
        }
        $days = [];
        $c = clone $first;
        while ($c <= $last) {
            $days[] = ['date'=>$c->format('Y-m-d'), 'dayNum'=>(int)$c->format('j')];
            $c->modify('+1 day');
        }
        $firstDayOffset = ((int)$first->format('N') + 6) % 7;
        $monthData = ['year'=>$year, 'monthName'=>$first->format('F'), 'firstDayOffset'=>$firstDayOffset, 'days'=>$days];
        echo json_encode(['success'=>true, 'monthData'=>$monthData, 'appointmentsMap'=>$appMap, 'blockedMap'=>$blockMap]);
        exit;
    }
}

// ================= HORAIRES DE TRAVAIL =================
if ($action === 'get_working_hours') {
    $stmt = $pdo->prepare("SELECT day_of_week, is_enabled, start_time, end_time FROM working_hours WHERE medecin_id = ?");
    $stmt->execute([$medecin_id]);
    $wh = [];
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $wh[$row['day_of_week']] = ['is_enabled'=>(bool)$row['is_enabled'], 'start_time'=>$row['start_time'], 'end_time'=>$row['end_time']];
    }
    echo json_encode(['success'=>true, 'workingHours'=>$wh]);
    exit;
}
if ($action === 'save_working_hours' && $method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $pdo->beginTransaction();
    try {
        foreach ($input['working_hours'] as $item) {
            $stmt = $pdo->prepare("INSERT INTO working_hours (medecin_id, day_of_week, is_enabled, start_time, end_time) 
                                   VALUES (?, ?, ?, ?, ?) 
                                   ON DUPLICATE KEY UPDATE is_enabled=?, start_time=?, end_time=?");
            $stmt->execute([
                $medecin_id, $item['day'], $item['enabled'], $item['start'], $item['end'],
                $item['enabled'], $item['start'], $item['end']
            ]);
        }
        $pdo->commit();
        echo json_encode(['success'=>true]);
    } catch(Exception $e) {
        $pdo->rollBack();
        echo json_encode(['success'=>false, 'error'=>$e->getMessage()]);
    }
    exit;
}

// ================= BLOCAGE DATES =================
if ($action === 'block_dates' && $method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $stmt = $pdo->prepare("INSERT INTO blocked_dates (medecin_id, start_date, end_date, reason) VALUES (?, ?, ?, ?)");
    $stmt->execute([$medecin_id, $input['start_date'], $input['end_date'], $input['reason'] ?? '']);
    echo json_encode(['success'=>true, 'message'=>'Dates bloquées avec succès !']);
    exit;
}

// ================= CONFIRMATION RDV =================
if ($action === 'confirm_appointment' && $method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $id = $input['id'];
    $stmt = $pdo->prepare("SELECT patient_name, email FROM appointments WHERE id = ? AND medecin_id = ?");
    $stmt->execute([$id, $medecin_id]);
    $patient = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$patient) {
        echo json_encode(['success'=>false, 'error'=>'RDV introuvable ou non autorisé']);
        exit;
    }
    $update = $pdo->prepare("UPDATE appointments SET status = 'confirmé' WHERE id = ?");
    $update->execute([$id]);
    $to = $patient['email'];
    $subject = "Confirmation de rendez-vous";
    $message = "Bonjour ".$patient['patient_name'].", votre rendez-vous est confirmé.";
    @mail($to, $subject, $message, "From: noreply@medreserve.com");
    echo json_encode(['success'=>true]);
    exit;
}

// ================= SUPPRESSION RDV =================
if ($action === 'delete_appointment' && $method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $id = $input['id'];
    $stmt = $pdo->prepare("SELECT patient_name, email FROM appointments WHERE id = ? AND medecin_id = ?");
    $stmt->execute([$id, $medecin_id]);
    $patient = $stmt->fetch(PDO::FETCH_ASSOC);
    if ($patient) {
        $to = $patient['email'];
        $subject = "Annulation de rendez-vous";
        $message = "Bonjour ".$patient['patient_name'].", votre rendez-vous a été annulé.";
        @mail($to, $subject, $message, "From: noreply@medreserve.com");
    }
    $delete = $pdo->prepare("DELETE FROM appointments WHERE id = ? AND medecin_id = ?");
    $delete->execute([$id, $medecin_id]);
    echo json_encode(['success'=>true]);
    exit;
}

// ================= CHANGEMENT MOT DE PASSE =================
if ($action === 'change_password' && $method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $old_password = $input['old_password'] ?? '';
    $new_password = $input['new_password'] ?? '';

    $stmt = $pdo->prepare("SELECT password FROM medecins WHERE id = ?");
    $stmt->execute([$medecin_id]);
    $current = $stmt->fetchColumn();

    if (!password_verify($old_password, $current)) {
        echo json_encode(['success'=>false, 'error'=>'Ancien mot de passe incorrect']);
        exit;
    }
    if (strlen($new_password) < 6) {
        echo json_encode(['success'=>false, 'error'=>'Le nouveau mot de passe doit avoir au moins 6 caractères']);
        exit;
    }

    $hash = password_hash($new_password, PASSWORD_DEFAULT);
    $update = $pdo->prepare("UPDATE medecins SET password = ? WHERE id = ?");
    $update->execute([$hash, $medecin_id]);
    echo json_encode(['success'=>true]);
    exit;
}

// ================= PRÉFÉRENCES =================
if ($action === 'get_preferences' && $method === 'GET') {
    $stmt = $pdo->prepare("SELECT notif_email, notif_rappel FROM preferences WHERE medecin_id = ?");
    $stmt->execute([$medecin_id]);
    $prefs = $stmt->fetch(PDO::FETCH_ASSOC);
    echo json_encode(['success'=>true, 'notif_email'=>$prefs['notif_email'] ?? 1, 'notif_rappel'=>$prefs['notif_rappel'] ?? 1]);
    exit;
}

if ($action === 'save_preferences' && $method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $notif_email = $input['notif_email'] ?? 1;
    $notif_rappel = $input['notif_rappel'] ?? 1;
    $stmt = $pdo->prepare("INSERT INTO preferences (medecin_id, notif_email, notif_rappel) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE notif_email=?, notif_rappel=?");
    $stmt->execute([$medecin_id, $notif_email, $notif_rappel, $notif_email, $notif_rappel]);
    echo json_encode(['success'=>true]);
    exit;
}

echo json_encode(['success'=>false, 'error'=>'Action inconnue']);
?>