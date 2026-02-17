function isEmpty(value) {
    return value.trim() === "";
}

function clearErrors() {
    document.querySelectorAll(".error").forEach(e => e.innerHTML = "");
    document.getElementById("success").innerHTML = "";
}

function validateForm() {

    clearErrors();

    let valid = true;

    let username = document.getElementById("username").value;
    let phone = document.getElementById("phone").value;
    let email = document.getElementById("email").value;
    let password = document.getElementById("password").value;
    let confirmPassword = document.getElementById("confirmPassword").value;

    if (isEmpty(username)) {
        document.getElementById("uError").innerHTML = "Username required";
        valid = false;
    }

    let phonePattern = /^[0-9]{10}$/;
    if (!phonePattern.test(phone)) {
        document.getElementById("pError").innerHTML = "Phone must be 10 digits";
        valid = false;
    }

    let emailPattern = /^[a-zA-Z]+@[a-zA-Z]{5}\.[a-zA-Z]{3,}$/;
    if (!emailPattern.test(email)) {
        document.getElementById("eError").innerHTML = "Invalid email format";
        valid = false;
    }

    let passPattern = /^(?=.*[A-Z])(?=.*\d)(?=.*[&,$#@]).{7,}$/;
    if (!passPattern.test(password)) {
        document.getElementById("passError").innerHTML =
            "Password needs capital, digit & special char";
        valid = false;
    }

    if (password !== confirmPassword) {
        document.getElementById("cError").innerHTML =
            "Passwords do not match";
        valid = false;
    }

    if (valid) {
        document.getElementById("success").innerHTML =
            "Thank you, your form is submitted successfully";
    }

    return false;
}
