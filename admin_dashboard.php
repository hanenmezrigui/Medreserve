<?php
session_start();
if (!isset($_SESSION['admin_id'])) {
    header('Location: admin_login.html');
    exit;
}
?>
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Dashboard Administrateur - MedReserve</title>
    <link rel="stylesheet" href="admin.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
</head>
<body>
<div class="admin-container">
    <aside class="admin-sidebar">
        <h2><i class="fas fa-shield-alt"></i> MedReserve Admin</h2>
        <nav>
            <a href="#" data-page="dashboard" class="active"><i class="fas fa-tachometer-alt"></i> Tableau de bord</a>
            <a href="#" data-page="patients"><i class="fas fa-users"></i> Patients</a>
            <a href="#" data-page="medecins"><i class="fas fa-user-md"></i> Médecins</a>
            <a href="#" data-page="rdv"><i class="fas fa-calendar-check"></i> Rendez-vous</a>
            <a href="#" data-page="notifications"><i class="fas fa-bell"></i> Notifications</a>
            <a href="#" data-page="conflits"><i class="fas fa-exclamation-triangle"></i> Conflits</a>
            <a href="#" id="logoutAdmin"><i class="fas fa-sign-out-alt"></i> Déconnexion</a>
        </nav>
    </aside>
    <main class="admin-main">
        <div id="adminContent"></div>
    </main>
</div>
<script src="admin.js"></script>
</body>
</html>