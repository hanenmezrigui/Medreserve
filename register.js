(function() {
  const form = document.getElementById('registerForm');

  function showError(elementId, message) {
    const errorDiv = document.getElementById(elementId);
    if (errorDiv) errorDiv.textContent = message;
  }

  function clearErrors() {
    const errorIds = ['prenomError', 'nomError', 'emailError', 'passwordError', 'confirmError', 'phoneError', 'adresseError', 'villeError', 'cpError'];
    errorIds.forEach(id => showError(id, ''));
    document.getElementById('successMessage').textContent = '';
  }

  function validateForm() {
    let isValid = true;

    const prenom = document.getElementById('prenom').value.trim();
    if (!prenom) { showError('prenomError', 'Le prénom est requis'); isValid = false; }

    const nom = document.getElementById('nom').value.trim();
    if (!nom) { showError('nomError', 'Le nom est requis'); isValid = false; }

    const email = document.getElementById('email').value.trim();
    const emailRegex = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/;
    if (!email) {
      showError('emailError', "L'adresse email est requise");
      isValid = false;
    } else if (!emailRegex.test(email)) {
      showError('emailError', "Format d'email invalide (exemple@domaine.com)");
      isValid = false;
    }

    const password = document.getElementById('password').value;
    const confirm = document.getElementById('confirmPassword').value;
    if (!password) {
      showError('passwordError', 'Le mot de passe est requis');
      isValid = false;
    } else if (password.length < 6) {
      showError('passwordError', '6 caractères minimum');
      isValid = false;
    }
    if (!confirm) {
      showError('confirmError', 'Confirmation requise');
      isValid = false;
    } else if (password !== confirm) {
      showError('confirmError', 'Les mots de passe ne correspondent pas');
      isValid = false;
    }

    const phone = document.getElementById('telephone').value.trim();
    const phoneDigits = phone.replace(/\D/g, '');
    if (!phone) {
      showError('phoneError', 'Le téléphone est requis');
      isValid = false;
    } else if (!/^\d{8}$/.test(phoneDigits)) {
      showError('phoneError', '8 chiffres exactement');
      isValid = false;
    }

    const adresse = document.getElementById('adresse').value.trim();
    if (!adresse) { showError('adresseError', "L'adresse complète est requise"); isValid = false; }

    const ville = document.getElementById('ville').value.trim();
    if (!ville) { showError('villeError', 'La ville est requise'); isValid = false; }

    const cp = document.getElementById('code_postal').value.trim();
    if (!cp) {
      showError('cpError', 'Le code postal est requis');
      isValid = false;
    } else if (!/^\d{4,5}$/.test(cp)) {
      showError('cpError', 'Code postal invalide (4 ou 5 chiffres)');
      isValid = false;
    }

    return isValid;
  }

  form.addEventListener('submit', async function(e) {
    e.preventDefault();
    clearErrors();
    if (!validateForm()) return;

    const formData = new FormData();
    formData.append('prenom', document.getElementById('prenom').value.trim());
    formData.append('nom', document.getElementById('nom').value.trim());
    formData.append('email', document.getElementById('email').value.trim());
    formData.append('password', document.getElementById('password').value);
    formData.append('telephone', document.getElementById('telephone').value.trim().replace(/\D/g, ''));
    formData.append('adresse', document.getElementById('adresse').value.trim());
    formData.append('ville', document.getElementById('ville').value.trim());
    formData.append('code_postal', document.getElementById('code_postal').value.trim());

    try {
      const response = await fetch('register.php', { method: 'POST', body: formData });
      const result = await response.text();

      if (result === 'success') {
        document.getElementById('successMessage').textContent = '✅ Compte créé avec succès ! Redirection vers la connexion...';
        form.reset();
        setTimeout(() => { window.location.href = 'login.html'; }, 2000);
      } else if (result === 'email_exists') {
        showError('emailError', 'Cet email est déjà utilisé.');
      } else {
        showError('emailError', 'Erreur serveur. Réessayez plus tard.');
      }
    } catch (err) {
      showError('emailError', 'Impossible de contacter le serveur.');
    }
  });
})();