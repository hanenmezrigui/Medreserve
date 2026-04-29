<?php
header('Content-Type: application/json');
$conn = new mysqli("localhost", "root", "", "medreserve");
if ($conn->connect_error) {
    echo json_encode([]);
    exit;
}

$specialite = trim($_GET['specialite'] ?? '');

// Fonction pour supprimer les accents
function sansAccents($str) {
    $str = mb_strtolower($str, 'UTF-8');
    $accents = ['à','á','â','ã','ä','ç','è','é','ê','ë','ì','í','î','ï','ñ','ò','ó','ô','õ','ö','ù','ú','û','ü','ý','ÿ'];
    $sans = ['a','a','a','a','a','c','e','e','e','e','i','i','i','i','n','o','o','o','o','o','u','u','u','u','y','y'];
    return str_replace($accents, $sans, $str);
}

$sql = "SELECT id, prenom, nom, specialite, adresse_cabinet, ville, telephone, email, num_enregistrement FROM medecins";
$params = [];
$types = "";

if (!empty($specialite)) {
    $specialite = sansAccents($specialite);
    $sql .= " WHERE LOWER(REPLACE(REPLACE(REPLACE(specialite, 'é', 'e'), 'è', 'e'), 'ô', 'o')) LIKE ?";
    $params[] = "%$specialite%";
    $types .= "s";
}

$stmt = $conn->prepare($sql);
if (!empty($params)) {
    $stmt->bind_param($types, ...$params);
}
$stmt->execute();
$result = $stmt->get_result();

$medecins = [];
while ($row = $result->fetch_assoc()) {
    $medecins[] = $row;
}
echo json_encode($medecins);
?>