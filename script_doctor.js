document.addEventListener("DOMContentLoaded", function() {
    const form = document.getElementById("doctorLoginForm");
    if (form) {
        form.addEventListener("submit", function(e) {
            e.preventDefault();
            let email = document.getElementById("email").value;
            let password = document.getElementById("password").value;
            let formData = new FormData();
            formData.append("email", email);
            formData.append("password", password);
            fetch("login_medecin.php", {
                method: "POST",
                body: formData
            })
            .then(res => res.text())
            .then(data => {
                if (data.trim() === "success") {
                    window.location.href = "index.html";
                } else {
                    document.getElementById("loginError").innerText = data;
                }
            })
            .catch(err => {
                document.getElementById("loginError").innerText = "Erreur réseau";
            });
        });
    }
});