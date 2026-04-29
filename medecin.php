<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);
header('Content-Type: text/plain; charset=utf-8');

$conn = new mysqli("localhost", "root", "", "medreserve");
if ($conn->connect_error) {
    die("Erreur de connexion à la base de données");
}

$prenom = $_POST['prenom'] ?? '';
$nom = $_POST['nom'] ?? '';
$email = $_POST['email'] ?? '';
$password = $_POST['password'] ?? '';
$confirm = $_POST['confirm_password'] ?? '';
$telephone = $_POST['telephone'] ?? '';
$specialite = $_POST['specialite'] ?? '';
$num_enregistrement = $_POST['num_enregistrement'] ?? '';
$adresse_cabinet = $_POST['adresse_cabinet'] ?? '';
$ville = $_POST['ville'] ?? '';

// Validation
if (empty($prenom) || empty($nom) || empty($email) || empty($password) || empty($telephone) || empty($specialite) || empty($num_enregistrement) || empty($adresse_cabinet) || empty($ville)) {
    die("Tous les champs sont obligatoires");
}
if ($password !== $confirm) {
    die("Les mots de passe ne correspondent pas");
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    die("Email invalide");
}

// Vérifier si l'email existe déjà
$check = $conn->prepare("SELECT id FROM medecins WHERE email = ?");
$check->bind_param("s", $email);
$check->execute();
$check->store_result();
if ($check->num_rows > 0) {
    die("Cet email est déjà utilisé");
}

// Hash du mot de passe
$hash = password_hash($password, PASSWORD_DEFAULT);

// Insertion
$stmt = $conn->prepare("INSERT INTO medecins (prenom, nom, email, password, telephone, specialite, num_enregistrement, adresse_cabinet, ville) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
$stmt->bind_param("sssssssss", $prenom, $nom, $email, $hash, $telephone, $specialite, $num_enregistrement, $adresse_cabinet, $ville);

if ($stmt->execute()) {
    echo "success";
} else {
    echo "Erreur SQL : " . $stmt->error;
}
?>