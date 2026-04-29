<?php
session_start();
$conn = new mysqli("localhost", "root", "", "medreserve");
if ($conn->connect_error) {
    die("error");
}

$email = $_POST['email'] ?? '';
$password = $_POST['password'] ?? '';
$type = $_POST['type'] ?? '';

if (empty($email) || empty($password) || empty($type)) {
    echo "error";
    exit;
}

$table = ($type === 'medecin') ? 'medecins' : 'patients';
$stmt = $conn->prepare("SELECT password FROM $table WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 1) {
    $user = $result->fetch_assoc();
    if (password_verify($password, $user['password'])) {
        $_SESSION['user_email'] = $email;
        $_SESSION['user_type'] = $type;
        echo $type;
        exit;
    }
}
echo "error";
?>