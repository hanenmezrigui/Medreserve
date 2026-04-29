document.getElementById('adminLoginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const formData = new FormData(this);
    fetch('admin_login.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            window.location.href = data.redirect;
        } else {
            document.getElementById('loginError').innerText = data.message;
        }
    })
    .catch(err => {
        document.getElementById('loginError').innerText = 'Erreur réseau';
    });
});