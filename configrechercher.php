<?php

$conn = new mysqli("localhost","root","","medreserve");

if($conn->connect_error){
die("Erreur connexion");
}

?>