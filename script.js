document.addEventListener("DOMContentLoaded", function() {
    function connecter(role, email, password) {
        let formData = new FormData();
        formData.append("email", email);
        formData.append("password", password);
        formData.append("type", role);
        fetch("login.php", {
            method: "POST",
            body: formData
        })
        .then(res => res.text())
        .then(data => {
            if (data.trim() === role) {
                if (role === "patient") window.location = "rechercher.html";
                else if (role === "medecin") window.location = "index.html";
            } else {
                document.getElementById("loginError").innerText = "Email ou mot de passe incorrect";
            }
        })
        .catch(err => {
            document.getElementById("loginError").innerText = "Erreur réseau";
        });
    }

    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", function(e) {
            e.preventDefault();
            let email = document.getElementById("email").value;
            let password = document.getElementById("password").value;
            let role = document.querySelector('input[name="type"]:checked').value;
            connecter(role, email, password);
        });
    }

    const adminBtn = document.getElementById("adminBtn");
    if (adminBtn) {
        adminBtn.addEventListener("click", function(e) {
            e.preventDefault();
            window.location.href = "admin_login.html";   // ← ligne modifiée
        });
    }

    const createAccountLink = document.getElementById("createAccountLink");
    if (createAccountLink) {
        createAccountLink.addEventListener("click", function(e) {
            e.preventDefault();
            let role = document.querySelector('input[name="type"]:checked').value;
            if (role === "medecin") {
                window.location.href = "medecin.html";
            } else {
                window.location.href = "register.html";
            }
        });
    }
});