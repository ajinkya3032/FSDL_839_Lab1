<?php
include "db.php";

$fname = $_POST['fname'];
$lname = $_POST['lname'];
$roll = $_POST['roll'];
$password = $_POST['password'];
$contact = $_POST['contact'];

$sql = "INSERT INTO students (fname, lname, roll, password, contact)
        VALUES ('$fname', '$lname', '$roll', '$password', '$contact')";

if (mysqli_query($conn, $sql)) {
    echo "Data inserted successfully";
} else {
    echo "Error";
}
?>