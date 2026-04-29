(function() {
  const form = document.getElementById('medecinRegisterForm');

  function showError(elementId, message) {
    const errorDiv = document.getElementById(elementId);
    if (errorDiv) errorDiv.textContent = message;
  }

  function clearErrors() {
    const errorIds = ['prenomError', 'nomError', 'emailError', 'passwordError', 'phoneError', 'specialiteError', 'numEnregError', 'adresseError', 'villeError', 'photoError'];
    errorIds.forEach(id => showError(id, ''));
    document.getElementById('successMessage').textContent = '';
  }

  function validateForm() {
    let isValid = true;

    // Prénom
    const prenom = document.getElementById('prenom').value.trim();
    if (!prenom) {
      showError('prenomError', 'Le prénom est requis');
      isValid = false;
    }

    // Nom
    const nom = document.getElementById('nom').value.trim();
    if (!nom) {
      showError('nomError', 'Le nom est requis');
      isValid = false;
    }

    // Email
    const email = document.getElementById('email').value.trim();
    const emailRegex = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/;
    if (!email) {
      showError('emailError', "L'adresse email est requise");
      isValid = false;
    } else if (!emailRegex.test(email)) {
      showError('emailError', "Format d'email invalide");
      isValid = false;
    }

    // Mot de passe
    const password = document.getElementById('password').value;
    if (!password) {
      showError('passwordError', 'Le mot de passe est requis');
      isValid = false;
    } else if (password.length < 6) {
      showError('passwordError', '6 caractères minimum');
      isValid = false;
    }

    // Téléphone
    const phone = document.getElementById('telephone').value.trim();
    const phoneDigits = phone.replace(/\D/g, '');
    if (!phone) {
      showError('phoneError', 'Le téléphone est requis');
      isValid = false;
    } else if (!/^\d{8}$/.test(phoneDigits)) {
      showError('phoneError', '8 chiffres exactement');
      isValid = false;
    }

    // Spécialité
    const specialite = document.getElementById('specialite').value;
    if (!specialite) {
      showError('specialiteError', 'Veuillez sélectionner une spécialité');
      isValid = false;
    }

    // Numéro d'enregistrement
    const numEnreg = document.getElementById('num_enregistrement').value.trim();
    if (!numEnreg) {
      showError('numEnregError', 'Le numéro d\'enregistrement est requis');
      isValid = false;
    } else if (!/^[A-Za-z0-9\-]{4,20}$/.test(numEnreg)) {
      showError('numEnregError', 'Format invalide (ex: TN-12345)');
      isValid = false;
    }

    // Adresse cabinet
    const adresse = document.getElementById('adresse_cabinet').value.trim();
    if (!adresse) {
      showError('adresseError', 'L\'adresse du cabinet est requise');
      isValid = false;
    }

    // Ville
    const ville = document.getElementById('ville').value.trim();
    if (!ville) {
      showError('villeError', 'La ville est requise');
      isValid = false;
    }

    // Photo (optionnelle, mais on peut vérifier le type/taille plus tard)
    const photo = document.getElementById('photo').files[0];
    if (photo) {
      const allowed = ['image/jpeg', 'image/png', 'image/jpg'];
      if (!allowed.includes(photo.type)) {
        showError('photoError', 'Format non supporté. Utilisez JPG ou PNG.');
        isValid = false;
      }
      if (photo.size > 2 * 1024 * 1024) {
        showError('photoError', 'La photo ne doit pas dépasser 2 Mo.');
        isValid = false;
      }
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
    formData.append('specialite', document.getElementById('specialite').value);
    formData.append('num_enregistrement', document.getElementById('num_enregistrement').value.trim());
    formData.append('adresse_cabinet', document.getElementById('adresse_cabinet').value.trim());
    formData.append('ville', document.getElementById('ville').value.trim());
    const photoFile = document.getElementById('photo').files[0];
    if (photoFile) {
      formData.append('photo', photoFile);
    }

    try {
      const response = await fetch('medecin.php', {
        method: 'POST',
        body: formData
      });
      const result = await response.text();

      if (result === 'success') {
        document.getElementById('successMessage').textContent = '✅ Compte médecin créé avec succès ! Redirection...';
        form.reset();
        setTimeout(() => {
          window.location.href = 'login.html';
        }, 2000);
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