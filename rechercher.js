let currentDoctor = null;
let selectedDate = null;
let selectedTime = null;
let currentStep = 1;

let doctorDisponibilites = {
    horaires: {},
    blocked_dates: [],
    reserved_slots: []
};

function loadDisponibilites(medecin_id, mois, annee) {
    return fetch(`get_disponibilites.php?medecin_id=${medecin_id}&mois=${mois}&annee=${annee}`)
        .then(res => res.json())
        .then(data => {
            doctorDisponibilites = data;
            console.log("Disponibilités chargées :", doctorDisponibilites);
        })
        .catch(err => console.error('Erreur chargement disponibilités:', err));
}

async function generateCalendar() {
    console.log("Génération calendrier pour médecin ID:", currentDoctor.id);
    
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    
    await loadDisponibilites(currentDoctor.id, month + 1, year);
    
    const firstDayOfMonth = new Date(year, month, 1);
    let startDay = firstDayOfMonth.getDay();
    let offset = (startDay === 0 ? 6 : startDay - 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const monthNames = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
    document.getElementById('monthYear').innerHTML = `${monthNames[month]} ${year}`;
    
    const calendarDiv = document.getElementById('calendar');
    calendarDiv.innerHTML = '';
    
    for (let i = 0; i < offset; i++) {
        let empty = document.createElement('div');
        empty.classList.add('day');
        empty.style.background = 'transparent';
        empty.style.cursor = 'default';
        calendarDiv.appendChild(empty);
    }
    
    for (let d = 1; d <= daysInMonth; d++) {
        let currentDate = new Date(year, month, d);
        let dayOfWeek = currentDate.getDay();
        let dayOfWeekIndex = dayOfWeek === 0 ? 7 : dayOfWeek;
        let dateStr = currentDate.toISOString().slice(0,10);
        
        let dayDiv = document.createElement('div');
        dayDiv.classList.add('day');
        dayDiv.innerText = d;
        
        // 1. Vérifier si la date est bloquée (vacances, congé)
        if (doctorDisponibilites.blocked_dates && doctorDisponibilites.blocked_dates.includes(dateStr)) {
            dayDiv.classList.add('blocked');
            dayDiv.title = "Jour bloqué (congé) – réservation impossible";
            dayDiv.style.background = "#34495e";
            dayDiv.style.color = "white";
            dayDiv.style.cursor = "not-allowed";
            dayDiv.onclick = null;
        }
        // 2. Vérifier si le médecin travaille ce jour
        else if (doctorDisponibilites.horaires[dayOfWeekIndex] && doctorDisponibilites.horaires[dayOfWeekIndex].is_enabled === true) {
            let start = doctorDisponibilites.horaires[dayOfWeekIndex].start;
            let end = doctorDisponibilites.horaires[dayOfWeekIndex].end;
            dayDiv.classList.add('available');
            dayDiv.title = `Disponible (${start} - ${end})`;
            dayDiv.style.background = "#d4edda";
            dayDiv.style.color = "#155724";
            dayDiv.onclick = () => selectDate(dayDiv, currentDate);
        }
        // 3. Sinon, jour non travaillé
        else {
            dayDiv.classList.add('unavailable');
            dayDiv.title = "Jour non travaillé";
            dayDiv.style.background = "#f8d7da";
            dayDiv.style.color = "#721c24";
            dayDiv.style.cursor = "not-allowed";
        }
        
        calendarDiv.appendChild(dayDiv);
    }
}

function selectDate(el, date) {
    document.querySelectorAll('.day').forEach(d => d.classList.remove('selected'));
    el.classList.add('selected');
    selectedDate = date;
    
    let dayOfWeek = date.getDay();
    let dayOfWeekIndex = dayOfWeek === 0 ? 7 : dayOfWeek;
    const horaire = doctorDisponibilites.horaires[dayOfWeekIndex];
    
    if (horaire && horaire.is_enabled) {
        generateTimeSlots(horaire.start, horaire.end, date);
    } else {
        generateTimeSlots(null, null, date);
    }
}

function generateTimeSlots(start, end, date) {
    const timesContainer = document.getElementById('times');
    timesContainer.innerHTML = '';
    
    if (!start || !end) {
        timesContainer.innerHTML = '<div class="no-slot">Aucun créneau disponible ce jour</div>';
        return;
    }
    
    let startHour = parseInt(start.split(':')[0]);
    let endHour = parseInt(end.split(':')[0]);
    let slots = [];
    for (let h = startHour; h < endHour; h++) {
        slots.push(`${h.toString().padStart(2,'0')}:00`);
    }
    
    const dateStr = date.toISOString().slice(0,10);
    
    slots.forEach(slot => {
        let slotDiv = document.createElement('div');
        slotDiv.classList.add('time');
        slotDiv.innerText = slot;
        
        // Vérifier si le créneau est déjà réservé
        const isReserved = doctorDisponibilites.reserved_slots && doctorDisponibilites.reserved_slots.includes(dateStr + ' ' + slot + ':00');
        if (isReserved) {
            slotDiv.classList.add('unavailable');
            slotDiv.style.background = '#f8d7da';
            slotDiv.style.cursor = 'not-allowed';
            slotDiv.title = 'Déjà réservé';
        } else {
            slotDiv.onclick = () => {
                document.querySelectorAll('.time').forEach(t => t.classList.remove('selected'));
                slotDiv.classList.add('selected');
                selectedTime = slot;
            };
        }
        timesContainer.appendChild(slotDiv);
    });
}

// ========== FONCTIONS POPUP RDV ==========
function openRdvPopup(doctor) {
    console.log("openRdvPopup appelé avec", doctor);
    currentDoctor = doctor;
    document.getElementById('doctorInfo').innerHTML = `Dr. ${doctor.prenom} ${doctor.nom} - ${doctor.specialite}`;
    resetPopup();
    document.getElementById('rdvPopup').style.display = 'flex';
    generateCalendar();
}

function closeRdvPopup() {
    document.getElementById('rdvPopup').style.display = 'none';
}

function resetPopup() {
    selectedDate = null;
    selectedTime = null;
    currentStep = 1;
    document.getElementById('motif').value = '';
    document.getElementById('patientNom').value = '';
    document.getElementById('patientEmail').value = '';
    document.getElementById('patientTel').value = '';
    document.getElementById('step1Error').innerHTML = '';
    document.getElementById('step2Error').innerHTML = '';
    document.getElementById('step3Error').innerHTML = '';
    document.getElementById('step4Error').innerHTML = '';
    showStep(1);
}

function showStep(step) {
    currentStep = step;
    document.querySelectorAll('.step-content').forEach((el, idx) => {
        if (idx + 1 === step) el.classList.add('active');
        else el.classList.remove('active');
    });
    document.querySelectorAll('.step').forEach((el, idx) => {
        if (idx + 1 === step) el.classList.add('active');
        else el.classList.remove('active');
    });
    const backBtn = document.querySelector('#step1 .back-btn');
    if (backBtn) {
        if (step === 1) backBtn.classList.add('disabled');
        else backBtn.classList.remove('disabled');
    }
}

function nextStep() {
    if (currentStep === 1) {
        if (!selectedDate || !selectedTime) {
            document.getElementById('step1Error').innerText = 'Veuillez choisir une date et une heure';
            return;
        }
        showStep(2);
    } else if (currentStep === 2) {
        validateMotif();
    } else if (currentStep === 3) {
        validatePatient();
    }
}

function prevStep() {
    if (currentStep > 1) showStep(currentStep - 1);
}

function validateMotif() {
    const motif = document.getElementById('motif').value.trim();
    if (motif === '') {
        document.getElementById('step2Error').innerText = 'Veuillez décrire le motif de la consultation';
        return;
    }
    showStep(3);
}

function validatePatient() {
    const nom = document.getElementById('patientNom').value.trim();
    const email = document.getElementById('patientEmail').value.trim();
    const tel = document.getElementById('patientTel').value.trim();
    if (nom === '' || email === '' || tel === '') {
        document.getElementById('step3Error').innerText = 'Tous les champs sont obligatoires';
        return;
    }
    if (!email.includes('@')) {
        document.getElementById('step3Error').innerText = 'Email invalide';
        return;
    }
    const recapDiv = document.getElementById('recap');
    const dateObj = new Date(selectedDate);
    const formattedDate = dateObj.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    recapDiv.innerHTML = `
        <strong>Dr. ${currentDoctor.prenom} ${currentDoctor.nom}</strong> - ${currentDoctor.specialite}<br>
        <strong>${formattedDate}</strong><br>
        <strong>${selectedTime}</strong><br>
        <strong>Motif :</strong> ${document.getElementById('motif').value}<br>
        <strong>Patient :</strong> ${nom}<br>
        <strong>Email :</strong> ${email}<br>
        <strong>Téléphone :</strong> ${tel}
    `;
    showStep(4);
}

function confirmRdv() {
    const nom = document.getElementById('patientNom').value.trim();
    const email = document.getElementById('patientEmail').value.trim();
    const tel = document.getElementById('patientTel').value.trim();
    const motif = document.getElementById('motif').value.trim();

    const dateObj = new Date(selectedDate);
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    const start_datetime = `${year}-${month}-${day} ${selectedTime}:00`;

    const rdvData = {
        medecin_id: currentDoctor.id,
        start_datetime: start_datetime,
        patient_name: nom,
        patient_email: email,
        patient_telephone: tel,
        reason: motif
    };

    fetch('save_rdv.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(rdvData)
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            showConfirmationPopup(data.reservation_num);
            closeRdvPopup();
        } else {
            document.getElementById('step4Error').innerText = data.message || 'Erreur lors de l\'enregistrement. Réessayez.';
        }
    })
    .catch(err => {
        console.error(err);
        document.getElementById('step4Error').innerText = 'Erreur réseau. Réessayez.';
    });
}

function showConfirmationPopup(reservationNumber) {
    const msgDiv = document.getElementById('confirmationMessage');
    msgDiv.innerHTML = `
        <h2>Rendez-vous confirmé !</h2>
        <p>Votre numéro de réservation : <strong>${reservationNumber}</strong></p>
        <p>Un email de confirmation a été envoyé.</p>
        <p>Vous recevrez des rappels 48h et 24h avant.</p>
        <button class="btn-search" onclick="closeConfirmationPopup()" style="margin-top:1rem;">Fermer</button>
    `;
    document.getElementById('confirmationPopup').style.display = 'flex';
}

function closeConfirmationPopup() {
    document.getElementById('confirmationPopup').style.display = 'none';
}

function showDoctorInfo(doctor) {
    const detailsDiv = document.getElementById('doctorDetails');
    detailsDiv.innerHTML = `
        <p><strong>Nom complet :</strong> Dr. ${doctor.prenom} ${doctor.nom}</p>
        <p><strong>Spécialité :</strong> ${doctor.specialite}</p>
        <p><strong>Adresse du cabinet :</strong> ${doctor.adresse_cabinet || 'Non renseignée'}</p>
        <p><strong>Ville :</strong> ${doctor.ville}</p>
        <p><strong>Téléphone :</strong> ${doctor.telephone || 'Non renseigné'}</p>
        <p><strong>Email :</strong> ${doctor.email || 'Non renseigné'}</p>
        <p><strong>N° enregistrement :</strong> ${doctor.num_enregistrement || 'Non renseigné'}</p>
    `;
    document.getElementById('infoPopup').style.display = 'flex';
}

function closeInfoPopup() {
    document.getElementById('infoPopup').style.display = 'none';
}

// ========== RECHERCHE DES MÉDECINS ==========
function searchDoctors() {
    const specialite = document.getElementById('specialite').value;
    const ville = document.getElementById('ville').value;
    const nom = document.getElementById('nom').value;
    const params = new URLSearchParams({ specialite, ville, nom });
    fetch(`get_medecins.php?${params.toString()}`)
        .then(res => res.json())
        .then(doctors => displayDoctors(doctors))
        .catch(err => console.error('Erreur fetch:', err));
}

function displayDoctors(doctors) {
    const container = document.getElementById('doctorsList');
    const countSpan = document.getElementById('resultCount');
    countSpan.innerText = doctors.length;
    if (doctors.length === 0) {
        container.innerHTML = '<div class="no-result">Aucun médecin trouvé</div>';
        return;
    }
    container.innerHTML = '';
    doctors.forEach(doc => {
        const card = document.createElement('div');
        card.className = 'doctor-card';
        card.innerHTML = `
            <div class="card-header">
                <h3>Dr. ${doc.prenom} ${doc.nom}</h3>
                <span class="rating">⭐ 4.8</span>
            </div>
            <div class="card-body">
                <div class="specialite">${doc.specialite}</div>
                <div class="adresse"><i class="fas fa-map-marker-alt"></i> ${doc.adresse_cabinet || 'Adresse non renseignée'}</div>
                <div class="ville"><i class="fas fa-city"></i> ${doc.ville}</div>
                <div class="card-buttons">
                    <button class="btn-info">Informations</button>
                    <button class="btn-rdv">Voir disponibilité</button>
                </div>
            </div>
        `;
        card.querySelector('.btn-info').addEventListener('click', () => showDoctorInfo(doc));
        card.querySelector('.btn-rdv').addEventListener('click', () => openRdvPopup(doc));
        container.appendChild(card);
    });
}

// Initialisation
document.getElementById('searchForm').addEventListener('submit', (e) => {
    e.preventDefault();
    searchDoctors();
});
window.addEventListener('load', () => {
    searchDoctors();
});