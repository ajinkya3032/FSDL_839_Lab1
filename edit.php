<?php
include "db.php";

$id = $_GET['id'];

$result = mysqli_query($conn, "SELECT * FROM students WHERE id=$id");
$row = mysqli_fetch_assoc($result);
?>

<!DOCTYPE html>
<html>
<body>

<h2>Edit Student</h2>

<form action="update.php" method="POST">

<input type="hidden" name="id" value="<?php echo $row['id']; ?>">

First Name: <input type="text" name="fname" value="<?php echo $row['fname']; ?>"><br><br>
Last Name: <input type="text" name="lname" value="<?php echo $row['lname']; ?>"><br><br>
Roll: <input type="text" name="roll" value="<?php echo $row['roll']; ?>"><br><br>
Contact: <input type="text" name="contact" value="<?php echo $row['contact']; ?>"><br><br>

<input type="submit" value="Update">

</form>

</body>
</html>