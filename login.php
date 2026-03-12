<?php

$conn = new mysqli("localhost","root","","medreserve");

if($conn->connect_error){
die("connection error");
}

$email = $_POST['email'] ?? '';
$password = $_POST['password'] ?? '';
$type = $_POST['type'] ?? '';

$sql="SELECT * FROM patients WHERE email='$email' AND type='$type'";

$result=$conn->query($sql);

if($result && $result->num_rows>0){

$user=$result->fetch_assoc();

if(password_verify($password,$user['password'])){

echo $type;

}else{

echo "error";

}

}else{

echo "error";

}

?>