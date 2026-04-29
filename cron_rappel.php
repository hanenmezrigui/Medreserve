<?php
$conn = new mysqli("localhost","root","","medreserve");
$stmt = $conn->prepare("SELECT a.patient_name, a.email, a.start_datetime, CONCAT(m.prenom,' ',m.nom) as medecin_nom
                        FROM appointments a LEFT JOIN medecins m ON a.medecin_id=m.id
                        WHERE a.start_datetime BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL 2 DAY) AND a.status='confirmé'");
$stmt->execute();
$rdvs = $stmt->get_result();
while($r=$rdvs->fetch_assoc()){
    $date = date('d/m/Y H:i', strtotime($r['start_datetime']));
    @mail($r['email'], "Rappel rendez-vous MedReserve", "Bonjour {$r['patient_name']}, votre rendez-vous avec Dr.{$r['medecin_nom']} le $date approche.");
}
echo "Rappels envoyés";
?>