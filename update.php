<?php
include "db.php";

$id = $_POST['id'];
$fname = $_POST['fname'];
$lname = $_POST['lname'];
$roll = $_POST['roll'];
$contact = $_POST['contact'];

$sql = "UPDATE students 
        SET fname='$fname', lname='$lname', roll='$roll', contact='$contact' 
        WHERE id=$id";

if (mysqli_query($conn, $sql)) {
    header("Location: view.php");
} else {
    echo "Update failed";
}
?>