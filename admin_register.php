<?php
session_start();
header('Content-Type: application/json');

$conn = new mysqli("localhost", "root", "", "medreserve");
if ($conn->connect_error) {
    echo json_encode(['success'=>false, 'message'=>'Erreur de connexion à la base de données']);
    exit;
}

$email = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';
$confirm = $_POST['confirm_password'] ?? '';

if (empty($email) || empty($password) || empty($confirm)) {
    echo json_encode(['success'=>false, 'message'=>'Tous les champs sont obligatoires']);
    exit;
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success'=>false, 'message'=>'Email invalide']);
    exit;
}
if ($password !== $confirm) {
    echo json_encode(['success'=>false, 'message'=>'Les mots de passe ne correspondent pas']);
    exit;
}
if (strlen($password) < 6) {
    echo json_encode(['success'=>false, 'message'=>'Le mot de passe doit contenir au moins 6 caractères']);
    exit;
}

// Vérifier si l'email existe déjà
$check = $conn->prepare("SELECT id FROM admins WHERE email = ?");
$check->bind_param("s", $email);
$check->execute();
$check->store_result();
if ($check->num_rows > 0) {
    echo json_encode(['success'=>false, 'message'=>'Cet email est déjà utilisé']);
    exit;
}

$hash = password_hash($password, PASSWORD_DEFAULT);
$stmt = $conn->prepare("INSERT INTO admins (email, password, role) VALUES (?, ?, 'simple_admin')");
$stmt->bind_param("ss", $email, $hash);
if ($stmt->execute()) {
    echo json_encode(['success'=>true, 'message'=>'Compte administrateur créé avec succès. Redirection...']);
} else {
    echo json_encode(['success'=>false, 'message'=>'Erreur lors de la création du compte']);
}
?>