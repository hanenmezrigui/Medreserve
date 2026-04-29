<?php
session_start();
header('Content-Type: application/json');

// TEMPORAIRE : forcer la session pour tester
if (!isset($_SESSION['admin_id'])) {
    $_SESSION['admin_id'] = 1;
}

$conn = new mysqli("localhost", "root", "", "medreserve");
if ($conn->connect_error) {
    echo json_encode(['error' => 'Erreur BDD: ' . $conn->connect_error]);
    exit;
}

$action = $_GET['action'] ?? '';

// ========== DASHBOARD ==========
if ($action === 'get_dashboard') {
    $totalPatients = (int)$conn->query("SELECT COUNT(*) FROM patients")->fetch_row()[0];
    $totalMedecins = (int)$conn->query("SELECT COUNT(*) FROM medecins")->fetch_row()[0];
    $rdvToday = (int)$conn->query("SELECT COUNT(*) FROM appointments WHERE DATE(start_datetime)=CURDATE()")->fetch_row()[0];
    $conflits = (int)$conn->query("SELECT COUNT(*) FROM conflits_rendez_vous WHERE statut='non_resolu'")->fetch_row()[0];
    
    $labels = []; $values = [];
    for ($i = 6; $i >= 0; $i--) {
        $date = date('Y-m-d', strtotime("-$i days"));
        $labels[] = date('d/m', strtotime($date));
        $stmt = $conn->prepare("SELECT COUNT(*) FROM appointments WHERE DATE(start_datetime)=?");
        $stmt->bind_param("s", $date);
        $stmt->execute();
        $values[] = (int)$stmt->get_result()->fetch_row()[0];
    }
    
    $html = '
    <div class="stats-grid">
        <div class="stat-card"><h3>' . $totalPatients . '</h3><p>Patients</p></div>
        <div class="stat-card"><h3>' . $totalMedecins . '</h3><p>Médecins</p></div>
        <div class="stat-card"><h3>' . $rdvToday . '</h3><p>RDV aujourd\'hui</p></div>
        <div class="stat-card"><h3>' . $conflits . '</h3><p>Conflits</p></div>
    </div>
    <div class="chart-container"><canvas id="rdvChart"></canvas></div>';
    echo json_encode(['html' => $html, 'stats' => ['labels' => $labels, 'values' => $values]]);
    exit;
}

// ========== PATIENTS ==========
elseif ($action === 'get_patients') {
    $search = $_GET['search'] ?? '';
    $like = "%$search%";
    $stmt = $conn->prepare("SELECT id, nom, email, created_at FROM patients WHERE nom LIKE ? LIMIT 20");
    $stmt->bind_param("s", $like);
    $stmt->execute();
    $users = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    $html = '<div class="search-bar"><input type="text" id="searchPatients" placeholder="Rechercher un patient..."></div>
             <div class="data-table">①<table class="table">
               <thead>②<th>Nom</th><th>Email</th><th>Inscription</th><th>Action</th>²</thead>
               <tbody>';
    foreach ($users as $u) {
        $html .= "<tr>
                    <td>" . htmlspecialchars($u['nom']) . "</td>
                    <td>" . htmlspecialchars($u['email']) . "</td>
                    <td>" . $u['created_at'] . "</td>
                    <td><button class='btn btn-danger' onclick='toggleUser(\"patients\",{$u['id']},\"desactiver\")'>Désactiver</button></td>
                  </tr>";
    }
    $html .= '</tbody></td></div>';
    echo json_encode(['html' => $html]);
    exit;
}

// ========== MÉDECINS ==========
elseif ($action === 'get_medecins') {
    $search = $_GET['search'] ?? '';
    $like = "%$search%";
    $stmt = $conn->prepare("SELECT id, prenom, nom, specialite, email, telephone FROM medecins WHERE nom LIKE ? OR prenom LIKE ? LIMIT 20");
    $stmt->bind_param("ss", $like, $like);
    $stmt->execute();
    $medecins = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
    $html = '<div class="search-bar"><input type="text" id="searchMedecins" placeholder="Rechercher un médecin..."></div>
             <div class="data-table">①<table class="table">
               <thead>②<th>Nom</th><th>Spécialité</th><th>Email</th><th>Téléphone</th><th>Action</th>²</thead>
               <tbody>';
    foreach ($medecins as $m) {
        $html .= "<tr>
                    <td>Dr. " . htmlspecialchars($m['prenom'] . ' ' . $m['nom']) . "</td>
                    <td>" . htmlspecialchars($m['specialite']) . "</td>
                    <td>" . htmlspecialchars($m['email']) . "</td>
                    <td>" . htmlspecialchars($m['telephone']) . "</td>
                    <td><button class='btn btn-danger' onclick='toggleUser(\"medecins\",{$m['id']},\"desactiver\")'>Désactiver</button></td>
                  </tr>";
    }
    $html .= '</tbody></table></div>';
    echo json_encode(['html' => $html]);
    exit;
}

// ========== RENDEZ-VOUS ==========
elseif ($action === 'get_rdv') {
    $sql = "SELECT a.id, a.patient_name, a.start_datetime, a.status, CONCAT(m.prenom,' ',m.nom) as medecin_nom
            FROM appointments a LEFT JOIN medecins m ON a.medecin_id = m.id ORDER BY a.start_datetime DESC LIMIT 50";
    $rdvs = $conn->query($sql)->fetch_all(MYSQLI_ASSOC);
    $html = '<div class="data-table">①<table class="table">
               <thead>②<th>Date</th><th>Patient</th><th>Médecin</th><th>Statut</th><th>Action</th>²</thead>
               <tbody>';
    foreach ($rdvs as $r) {
        $html .= "<tr>
                    <td>" . htmlspecialchars($r['start_datetime']) . "</td>
                    <td>" . htmlspecialchars($r['patient_name']) . "</td>
                    <td>" . htmlspecialchars($r['medecin_nom']) . "</td>
                    <td>" . htmlspecialchars($r['status']) . "</td>
                    <td><button class='btn btn-warning' onclick='annulerRdv({$r['id']})'>Annuler</button></td>
                  </tr>";
    }
    $html .= '</tbody></table></div>';
    echo json_encode(['html' => $html]);
    exit;
}

// ========== NOTIFICATIONS (simplifiée) ==========
elseif ($action === 'get_notifications') {
    $sql = "SELECT n.*, 
                   CASE WHEN n.destinataire_type='patient' THEN p.nom 
                        WHEN n.destinataire_type='medecin' THEN CONCAT(m.prenom,' ',m.nom) 
                   END as destinataire_nom
            FROM notifications n
            LEFT JOIN patients p ON n.destinataire_type='patient' AND n.destinataire_id=p.id
            LEFT JOIN medecins m ON n.destinataire_type='medecin' AND n.destinataire_id=m.id
            ORDER BY n.date_envoi DESC LIMIT 50";
    $result = $conn->query($sql);
    $notifs = $result->fetch_all(MYSQLI_ASSOC);
    
    $html = '<div class="card" style="background:white; padding:20px; border-radius:20px; margin-bottom:20px;">
                <h3>✉️ Envoyer une notification</h3>
                <form id="notifForm">
                    <input type="text" name="titre" placeholder="Titre" style="width:100%; padding:10px; margin:10px 0; border-radius:8px; border:1px solid #ccc;" required>
                    <textarea name="message" placeholder="Message" style="width:100%; padding:10px; margin:10px 0; border-radius:8px; border:1px solid #ccc;" rows="4" required></textarea>
                    <select name="destinataire" style="width:100%; padding:10px; margin:10px 0; border-radius:8px;">
                        <option value="tous_patients">📋 Tous les patients</option>
                        <option value="tous_medecins">👨‍⚕️ Tous les médecins</option>
                    </select>
                    <button type="submit" class="btn btn-success" style="background:#2ecc71; color:white; padding:12px; border:none; border-radius:40px; cursor:pointer;">Envoyer</button>
                </form>
            </div>
            <h3>📜 Historique des notifications</h3>
            <div class="data-table">①<table class="table">
                <thead>②<th>Date</th><th>Titre</th><th>Destinataire</th><th>Message</th>²</thead>
                <tbody>';
    foreach ($notifs as $n) {
        $html .= "<tr>
                    <td>" . $n['date_envoi'] . "</td>
                    <td>" . htmlspecialchars($n['titre']) . "</td>
                    <td>" . htmlspecialchars($n['destinataire_nom']) . "</td>
                    <td>" . htmlspecialchars(substr($n['message'], 0, 50)) . (strlen($n['message']) > 50 ? "..." : "") . "</td>
                  </tr>";
    }
    $html .= '</tbody></table></div>';
    echo json_encode(['html' => $html]);
    exit;
}

elseif ($action === 'send_notification') {
    $input = json_decode(file_get_contents('php://input'), true);
    $titre = $input['titre'] ?? '';
    $message = $input['message'] ?? '';
    $dest = $input['destinataire'] ?? '';
    
    if ($dest === 'tous_patients') {
        $conn->query("INSERT INTO notifications (titre, message, destinataire_type, destinataire_id) SELECT '$titre', '$message', 'patient', id FROM patients");
    } elseif ($dest === 'tous_medecins') {
        $conn->query("INSERT INTO notifications (titre, message, destinataire_type, destinataire_id) SELECT '$titre', '$message', 'medecin', id FROM medecins");
    }
    echo json_encode(['success' => true, 'message' => 'Notification envoyée avec succès']);
    exit;
}

// ========== CONFLITS ==========
elseif ($action === 'get_conflits') {
    $sql = "SELECT c.*, m.prenom, m.nom as medecin_nom,
                   a1.patient_name as patient1_nom, a2.patient_name as patient2_nom
            FROM conflits_rendez_vous c
            LEFT JOIN medecins m ON c.medecin_id = m.id
            LEFT JOIN appointments a1 ON c.rendez_vous1_id = a1.id
            LEFT JOIN appointments a2 ON c.rendez_vous2_id = a2.id
            WHERE c.statut='non_resolu'";
    $conflits = $conn->query($sql)->fetch_all(MYSQLI_ASSOC);
    
    $html = '<div class="data-table">①<table class="table">
                <thead>②<th>ID</th><th>Médecin</th><th>Patients</th><th>Date</th><th>Type</th><th>Actions</th>²</thead>
                <tbody>';
    foreach ($conflits as $c) {
        $html .= "<tr>
                    <td>" . $c['id'] . "</td>
                    <td>Dr. " . htmlspecialchars($c['prenom'] . ' ' . $c['medecin_nom']) . "</td>
                    <td>" . htmlspecialchars($c['patient1_nom'] . ' / ' . $c['patient2_nom']) . "</td>
                    <td>" . $c['date_conflit'] . "</td>
                    <td>" . $c['type_conflit'] . "</td>
                    <td><button class='btn btn-success' onclick='resoudreConflit(" . $c['id'] . ")'>Résoudre</button></td>
                  </tr>";
    }
    $html .= '</tbody></table></div>';
    echo json_encode(['html' => $html]);
    exit;
}

elseif ($action === 'resoudre_conflit') {
    $input = json_decode(file_get_contents('php://input'), true);
    $id = $input['id'];
    $stmt = $conn->prepare("UPDATE conflits_rendez_vous SET statut='resolu' WHERE id=?");
    $stmt->bind_param("i", $id);
    $stmt->execute();
    echo json_encode(['success' => true]);
    exit;
}

echo json_encode(['error' => 'Action non reconnue: ' . $action]);
?>