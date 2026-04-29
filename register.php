<?php
header('Content-Type: text/plain; charset=utf-8');

$conn = new mysqli("localhost", "root", "", "medreserve");
if ($conn->connect_error) {
    die("db_error");
}

$prenom      = htmlspecialchars(trim($_POST['prenom'] ?? ''));
$nom         = htmlspecialchars(trim($_POST['nom'] ?? ''));
$email       = htmlspecialchars(trim($_POST['email'] ?? ''));
$password    = $_POST['password'] ?? '';
$telephone   = htmlspecialchars(trim($_POST['telephone'] ?? ''));
$adresse     = htmlspecialchars(trim($_POST['adresse'] ?? ''));
$ville       = htmlspecialchars(trim($_POST['ville'] ?? ''));
$code_postal = htmlspecialchars(trim($_POST['code_postal'] ?? ''));

if (empty($prenom) || empty($nom) || empty($email) || empty($password) || empty($telephone) || empty($adresse) || empty($ville) || empty($code_postal)) {
    echo "missing_fields";
    exit;
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo "invalid_email";
    exit;
}
if (!preg_match('/^\d{8}$/', $telephone)) {
    echo "invalid_phone";
    exit;
}
if (strlen($password) < 6) {
    echo "weak_password";
    exit;
}
if (!preg_match('/^\d{4,5}$/', $code_postal)) {
    echo "invalid_cp";
    exit;
}

$check = $conn->prepare("SELECT id FROM patients WHERE email = ?");
$check->bind_param("s", $email);
$check->execute();
$result = $check->get_result();
if ($result->num_rows > 0) {
    echo "email_exists";
    exit;
}

$hashedPassword = password_hash($password, PASSWORD_DEFAULT);

$stmt = $conn->prepare("INSERT INTO patients (prenom, nom, email, password, telephone, adresse, ville, code_postal) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
$stmt->bind_param("ssssssss", $prenom, $nom, $email, $hashedPassword, $telephone, $adresse, $ville, $code_postal);

if ($stmt->execute()) {
    echo "success";
} else {
    echo "db_error";
}

$stmt->close();
$conn->close();
?>