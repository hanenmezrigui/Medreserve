<?php

$conn = new mysqli("localhost","root","","medreserve");

$prenom=$_POST['prenom'];
$nom=$_POST['nom'];
$email=$_POST['email'];
$password=password_hash($_POST['password'],PASSWORD_DEFAULT);
$telephone=$_POST['telephone'];
$adresse=$_POST['adresse'];
$ville=$_POST['ville'];
$postal=$_POST['postal'];

$sql="INSERT INTO patients(prenom,nom,email,password,telephone,adresse,ville,postal)
VALUES('$prenom','$nom','$email','$password','$telephone','$adresse','$ville','$postal')";

if($conn->query($sql)==TRUE){

mail($email,"Compte créé","Votre compte MedReserve est créé avec succès");

echo "<script>
alert('Compte créé avec succès');
window.location='login.html';
</script>";

}

?>