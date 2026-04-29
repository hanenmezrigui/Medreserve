<?php
session_start();
$conn = new mysqli("localhost", "root", "", "medreserve");
if ($conn->connect_error) {
    die("Erreur connexion BDD");
}

$email = $_POST['email'] ?? '';
$password = $_POST['password'] ?? '';

if (empty($email) || empty($password)) {
    echo "Email et mot de passe requis";
    exit;
}

$stmt = $conn->prepare("SELECT id, password FROM medecins WHERE email = ?");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 1) {
    $user = $result->fetch_assoc();
    if (password_verify($password, $user['password'])) {
        $_SESSION['user_email'] = $email;
        $_SESSION['user_type'] = 'medecin';
        $_SESSION['medecin_id'] = $user['id'];
        echo "success";
        exit;
    } else {
        echo "Mot de passe incorrect";
        exit;
    }
} else {
    echo "Aucun compte médecin trouvé. <a href='medecin.html'>Créez un compte</a>";
    exit;
}
?>