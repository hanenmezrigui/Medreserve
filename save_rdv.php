<?php

include "configrechercher.php";

$doctor=$_POST['doctor'];
$day=$_POST['day'];
$time=$_POST['time'];
$motif=$_POST['motif'];

mysqli_query($conn,"INSERT INTO rdv(doctor_id,day,time,motif)
VALUES('$doctor','$day','$time','$motif')");

?>