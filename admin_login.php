<?php
session_start();
header('Content-Type: application/json');

$conn = new mysqli("localhost", "root", "", "medreserve");
if ($conn->connect_error) {
    echo json_encode(['success'=>false, 'message'=>'Erreur BDD']);
    exit;
}

$email = $_POST['email'] ?? '';
$password = $_POST['password'] ?? '';

if (empty($email) || empty($password)) {
    echo json_encode(['success'=>false, 'message'=>'Email et mot de passe requis']);
    exit;
}

$stmt = $conn->prepare("SELECT id, password FROM admins WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 1) {
    $admin = $result->fetch_assoc();
    if (password_verify($password, $admin['password'])) {
        $_SESSION['admin_id'] = $admin['id'];
        echo json_encode(['success'=>true, 'redirect'=>'admin_dashboard.php']);
        exit;
    }
}
echo json_encode(['success'=>false, 'message'=>'Email ou mot de passe incorrect']);
?>