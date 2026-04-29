console.log("index.js chargé");

let currentView = 'day';
let currentDate = new Date();
let activeManagement = null;

const agendaContainer = document.getElementById('agendaContainer');
const managementContainer = document.getElementById('managementContainer');

let modal = null;

async function apiCall(params, method = 'GET', body = null) {
    let url = `index.php?${new URLSearchParams(params).toString()}`;
    console.log("API call:", url);
    const options = { method, headers: { 'Content-Type': 'application/json' } };
    if (body) options.body = JSON.stringify(body);
    try {
        const res = await fetch(url, options);
        const text = await res.text();
        console.log("Réponse brute:", text);
        try {
            return JSON.parse(text);
        } catch(e) {
            console.error("Réponse non JSON:", text);
            return { success: false, error: "Réponse invalide du serveur" };
        }
    } catch(err) {
        console.error("Erreur réseau:", err);
        return { success: false, error: err.message };
    }
}

async function updateStats() {
    const today = new Date().toISOString().slice(0,10);
    const monday = getMonday(new Date());
    const sunday = getSunday(monday);
    const data = await apiCall({ action: 'get_stats', today, week_start: monday, week_end: sunday });
    if (data.success) {
        document.getElementById('todayCount').innerText = data.todayCount;
        document.getElementById('weekCount').innerText = data.weekCount;
    } else {
        console.warn("Stats error:", data.error);
    }
}

function getMonday(d) { const date = new Date(d); date.setDate(date.getDate() - (date.getDay() + 6) % 7); return date.toISOString().slice(0,10); }
function getSunday(mon) { const d = new Date(mon); d.setDate(d.getDate() + 6); return d.toISOString().slice(0,10); }

async function loadAgenda() {
    if (activeManagement) return;
    agendaContainer.style.display = 'block';
    managementContainer.style.display = 'none';
    agendaContainer.innerHTML = '<div style="text-align:center">Chargement...</div>';
    let params = { action: 'get_appointments', view: currentView };
    if (currentView === 'day') params.date = currentDate.toISOString().slice(0,10);
    else if (currentView === 'week') {
        params.start = getMonday(currentDate);
        params.end = getSunday(new Date(params.start));
    } else if (currentView === 'month') {
        params.year = currentDate.getFullYear();
        params.month = currentDate.getMonth() + 1;
    }
    const data = await apiCall(params);
    if (data.success) {
        renderAgenda(data);
    } else {
        agendaContainer.innerHTML = `<div class="error-message">❌ Erreur : ${data.error || 'Impossible de charger l\'agenda'}</div>`;
    }
    updateStats();
}

function renderAgenda(data) {
    if (currentView === 'day') renderDay(data);
    else if (currentView === 'week') renderWeek(data);
    else renderMonth(data);
    addNavigationButtons();
    attachClickEvents();
}

function renderDay(data) {
    const hours = ['08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00'];
    let html = `<div class="day-view"><h3>📅 ${data.date} ${data.blockedInfo ? '🔒 Bloqué' : ''}</h3>`;
    hours.forEach(h => {
        const appts = data.appointments.filter(a => a.start_time === h);
        html += `<div class="hour-slot"><div class="hour-label">${h}</div><div>`;
        if (!appts.length) html += `<div class="no-appt">— Aucun rendez-vous</div>`;
        appts.forEach(a => {
            html += `<div class="appointment-item" data-id="${a.id}" data-patient='${JSON.stringify(a)}'>
                        <div class="appointment-name">${escapeHtml(a.patient_name)}</div>
                        <div class="appointment-reason">${escapeHtml(a.reason)}</div>
                     </div>`;
        });
        html += `</div></div>`;
    });
    agendaContainer.innerHTML = html;
}

function renderWeek(data) {
    let html = `<div class="week-view"><table class="week-table"><thead><tr>`;
    data.weekDays.forEach(d => html += `<th>${d.weekday}<br>${d.date}</th>`);
    html += `</thead><tbody><tr>`;
    data.weekDays.forEach(day => {
        const apts = data.appointmentsByDay[day.date] || [];
        const blocked = data.blockedDays.includes(day.date);
        html += `<td style="${blocked ? 'background:#fff3ea' : ''}">`;
        if (blocked) html += `<div class="blocked-badge">⛔ Bloqué</div>`;
        apts.forEach(a => {
            html += `<div class="appt-card" data-id="${a.id}" data-patient='${JSON.stringify(a)}'>
                        <strong>${escapeHtml(a.patient_name)}</strong><br>${escapeHtml(a.reason)}<br>${a.start_time}
                     </div>`;
        });
        if (!apts.length && !blocked) html += `<div class="no-appt">Libre</div>`;
        html += `</td>`;
    });
    html += `</tbody></table></div>`;
    agendaContainer.innerHTML = html;
}

function renderMonth(data) {
    let html = `<div><strong>${data.monthData.monthName} ${data.monthData.year}</strong><div class="month-grid">`;
    ['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'].forEach(d => html += `<div style="font-weight:600">${d}</div>`);
    for (let i=0; i<data.monthData.firstDayOffset; i++) html += `<div class="month-day"></div>`;
    data.monthData.days.forEach(day => {
        const apts = data.appointmentsMap[day.date] || [];
        const blocked = data.blockedMap[day.date];
        html += `<div class="month-day"><div class="month-day-number">${day.dayNum}</div>`;
        if (blocked) html += `<div class="blocked-badge">🚫 Bloqué</div>`;
        apts.slice(0,2).forEach(a => {
            html += `<div style="font-size:11px; background:#eef2f5; border-radius:12px; padding:2px 6px; cursor:pointer;" data-id="${a.id}" data-patient='${JSON.stringify(a)}'>${escapeHtml(a.patient_name)}</div>`;
        });
        if (apts.length>2) html += `<div>+${apts.length-2}</div>`;
        html += `</div>`;
    });
    agendaContainer.innerHTML = html;
}

function attachClickEvents() {
    document.querySelectorAll('[data-id]').forEach(el => {
        el.removeEventListener('click', handleAppointmentClick);
        el.addEventListener('click', handleAppointmentClick);
    });
}

function handleAppointmentClick(e) {
    const target = e.currentTarget;
    const patientData = target.getAttribute('data-patient');
    if (patientData) {
        const appointment = JSON.parse(patientData);
        showModal(appointment);
    }
}

function showModal(appointment) {
    if (!modal) createModal();
    const infoDiv = document.getElementById('modalPatientInfo');
    infoDiv.innerHTML = `
        <p><strong>Nom :</strong> ${escapeHtml(appointment.patient_name)}</p>
        <p><strong>Raison :</strong> ${escapeHtml(appointment.reason)}</p>
        <p><strong>Email :</strong> ${escapeHtml(appointment.email || 'Non renseigné')}</p>
        <p><strong>Date & Heure :</strong> ${appointment.start_datetime || (appointment.date + ' ' + appointment.start_time)}</p>
        <p><strong>Statut :</strong> ${escapeHtml(appointment.status || 'confirmé')}</p>
    `;
    modal.style.display = 'flex';
    
    const confirmBtn = document.getElementById('modalConfirmBtn');
    const deleteBtn = document.getElementById('modalDeleteBtn');
    const newConfirm = confirmBtn.cloneNode(true);
    const newDelete = deleteBtn.cloneNode(true);
    confirmBtn.parentNode.replaceChild(newConfirm, confirmBtn);
    deleteBtn.parentNode.replaceChild(newDelete, deleteBtn);
    
    newConfirm.onclick = async () => {
        const res = await apiCall({ action: 'confirm_appointment' }, 'POST', { id: appointment.id });
        if (res.success) {
            showMessage('✅ Rendez-vous confirmé, email envoyé.');
            modal.style.display = 'none';
            loadAgenda();
        } else {
            showMessage('❌ Erreur confirmation', true);
        }
    };
    newDelete.onclick = async () => {
        if (confirm('Supprimer définitivement ce rendez-vous ?')) {
            const res = await apiCall({ action: 'delete_appointment' }, 'POST', { id: appointment.id });
            if (res.success) {
                showMessage('🗑️ Rendez-vous supprimé.');
                modal.style.display = 'none';
                loadAgenda();
            } else {
                showMessage('❌ Erreur suppression', true);
            }
        }
    };
}

function createModal() {
    if (document.getElementById('appointmentModal')) return;
    const modalDiv = document.createElement('div');
    modalDiv.id = 'appointmentModal';
    modalDiv.className = 'modal';
    modalDiv.innerHTML = `
        <div class="modal-content">
            <h3>Détails du rendez-vous</h3>
            <div id="modalPatientInfo"></div>
            <div class="modal-buttons">
                <button class="confirm-btn" id="modalConfirmBtn">✅ Confirmer</button>
                <button class="delete-btn" id="modalDeleteBtn">🗑️ Supprimer</button>
                <button class="close-modal" id="modalCloseBtn">Fermer</button>
            </div>
        </div>
    `;
    document.body.appendChild(modalDiv);
    modal = modalDiv;
    document.getElementById('modalCloseBtn').onclick = () => modal.style.display = 'none';
    window.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };
}

function addNavigationButtons() {
    let header = agendaContainer.querySelector('.agenda-header');
    if (!header) {
        agendaContainer.insertAdjacentHTML('afterbegin', `<div class="agenda-header"><div class="current-view-title"></div><div class="nav-buttons"><button class="nav-btn" id="prevBtn">Précédent</button><button class="nav-btn nav-btn-primary" id="todayBtn">Aujourd'hui</button><button class="nav-btn" id="nextBtn">Suivant</button></div></div>`);
        header = agendaContainer.querySelector('.agenda-header');
    }
    let title = '';
    if (currentView === 'day') title = `Jour · ${currentDate.toISOString().slice(0,10)}`;
    else if (currentView === 'week') title = `Semaine du ${getMonday(currentDate)}`;
    else title = `${currentDate.toLocaleString('fr', {month:'long', year:'numeric'})}`;
    header.querySelector('.current-view-title').innerHTML = `📆 ${title}`;
    document.getElementById('prevBtn').onclick = () => { changeDate(-1); loadAgenda(); };
    document.getElementById('nextBtn').onclick = () => { changeDate(1); loadAgenda(); };
    document.getElementById('todayBtn').onclick = () => { currentDate = new Date(); loadAgenda(); };
}

function changeDate(delta) {
    if (currentView === 'day') currentDate.setDate(currentDate.getDate() + delta);
    else if (currentView === 'week') currentDate.setDate(currentDate.getDate() + delta * 7);
    else currentDate.setMonth(currentDate.getMonth() + delta);
}

async function loadWorkingHours() {
    managementContainer.style.display = 'block';
    agendaContainer.style.display = 'none';
    const data = await apiCall({ action: 'get_working_hours' });
    if (!data.success) {
        managementContainer.innerHTML = `<div class="error-message">Erreur chargement horaires: ${data.error}</div>`;
        return;
    }
    const days = ['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'];
    let html = `<h2>⏱️ Horaires de travail</h2>`;
    for (let i=1; i<=7; i++) {
        const wh = data.workingHours[i] || { is_enabled: false, start_time: '09:00', end_time: '17:00' };
        html += `<div class="day-row">
            <div class="day-name">${days[i-1]}</div>
            <label><input type="checkbox" class="day-enable" data-day="${i}" ${wh.is_enabled ? 'checked' : ''}> Actif</label>
            <div class="time-inputs">
                <input type="time" class="start-time" data-day="${i}" value="${wh.start_time}" ${!wh.is_enabled ? 'disabled' : ''}>
                <span>à</span>
                <input type="time" class="end-time" data-day="${i}" value="${wh.end_time}" ${!wh.is_enabled ? 'disabled' : ''}>
            </div>
        </div>`;
    }
    html += `<button class="save-btn" id="saveWorkingHoursBtn">Enregistrer</button>`;
    managementContainer.innerHTML = html;
    document.querySelectorAll('.day-enable').forEach(cb => {
        cb.addEventListener('change', e => {
            const day = e.target.dataset.day;
            document.querySelector(`.start-time[data-day="${day}"]`).disabled = !e.target.checked;
            document.querySelector(`.end-time[data-day="${day}"]`).disabled = !e.target.checked;
        });
    });
    document.getElementById('saveWorkingHoursBtn').onclick = async () => {
        const updates = [];
        for (let i=1; i<=7; i++) {
            updates.push({
                day: i,
                enabled: document.querySelector(`.day-enable[data-day="${i}"]`).checked,
                start: document.querySelector(`.start-time[data-day="${i}"]`).value,
                end: document.querySelector(`.end-time[data-day="${i}"]`).value
            });
        }
        const res = await apiCall({ action: 'save_working_hours' }, 'POST', { working_hours: updates });
        if (res.success) showMessage('✅ Horaires enregistrés !');
        else showMessage('Erreur', true);
    };
}

async function loadBlockDates() {
    managementContainer.style.display = 'block';
    agendaContainer.style.display = 'none';
    managementContainer.innerHTML = `<h2>📅 Bloquer des dates</h2>
    <div class="block-form">
        <input type="date" id="blockStart">
        <input type="date" id="blockEnd">
        <input type="text" id="blockReason" placeholder="Raison (Vacances, Congé)">
        <button class="save-btn" id="submitBlockBtn">Bloquer les dates</button>
    </div>`;
    document.getElementById('submitBlockBtn').onclick = async () => {
        const start = document.getElementById('blockStart').value;
        const end = document.getElementById('blockEnd').value;
        const reason = document.getElementById('blockReason').value;
        if (!start || !end) { showMessage('Dates requises', true); return; }
        const res = await apiCall({ action: 'block_dates' }, 'POST', { start_date: start, end_date: end, reason });
        if (res.success) showMessage('✔ Dates bloquées avec succès !');
        else showMessage('Erreur', true);
    };
}

// ================= PARAMÈTRES =================
async function loadSettings() {
    managementContainer.style.display = 'block';
    agendaContainer.style.display = 'none';
    
    // Récupérer les préférences actuelles
    const prefs = await apiCall({ action: 'get_preferences' });
    
    managementContainer.innerHTML = `
        <div style="padding:20px; max-width:500px;">
            <h2><i class="fas fa-cog"></i> Paramètres du compte</h2>
            
            <h3>🔑 Changer le mot de passe</h3>
            <form id="settingsForm">
                <input type="password" id="old_password" placeholder="Ancien mot de passe" required style="width:100%; padding:10px; margin:10px 0; border-radius:8px; border:1px solid #ccc;">
                <input type="password" id="new_password" placeholder="Nouveau mot de passe" required style="width:100%; padding:10px; margin:10px 0; border-radius:8px; border:1px solid #ccc;">
                <input type="password" id="confirm_password" placeholder="Confirmer le mot de passe" required style="width:100%; padding:10px; margin:10px 0; border-radius:8px; border:1px solid #ccc;">
                <button type="submit" class="save-btn" style="background:#1e63b6; color:white; padding:12px; border:none; border-radius:40px; width:100%; cursor:pointer;">Changer le mot de passe</button>
                <div id="settingsMessage" class="error-message" style="margin-top:15px;"></div>
            </form>
            
            <hr style="margin:20px 0;">
            
            <h3>🔔 Notifications</h3>
            <label><input type="checkbox" id="notifEmail" ${prefs.success && prefs.notif_email ? 'checked' : ''}> Recevoir les confirmations par email</label><br><br>
            <label><input type="checkbox" id="notifRappel" ${prefs.success && prefs.notif_rappel ? 'checked' : ''}> Recevoir les rappels 24h avant</label><br><br>
            <button id="saveNotifBtn" class="save-btn" style="background:#1e63b6; color:white; padding:12px; border:none; border-radius:40px; width:100%; cursor:pointer;">Sauvegarder préférences</button>
            <div id="notifMessage" class="error-message" style="margin-top:15px;"></div>
        </div>
    `;

    // Changement de mot de passe
    document.getElementById('settingsForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const old_pass = document.getElementById('old_password').value;
        const new_pass = document.getElementById('new_password').value;
        const confirm_pass = document.getElementById('confirm_password').value;

        if (new_pass !== confirm_pass) {
            document.getElementById('settingsMessage').innerText = 'Les nouveaux mots de passe ne correspondent pas';
            document.getElementById('settingsMessage').style.color = 'red';
            return;
        }
        if (new_pass.length < 6) {
            document.getElementById('settingsMessage').innerText = 'Le mot de passe doit contenir au moins 6 caractères';
            document.getElementById('settingsMessage').style.color = 'red';
            return;
        }

        const res = await apiCall({ action: 'change_password' }, 'POST', { old_password: old_pass, new_password: new_pass });
        if (res.success) {
            document.getElementById('settingsMessage').style.color = 'green';
            document.getElementById('settingsMessage').innerText = 'Mot de passe modifié avec succès !';
            document.getElementById('settingsForm').reset();
        } else {
            document.getElementById('settingsMessage').style.color = 'red';
            document.getElementById('settingsMessage').innerText = res.error || 'Erreur lors du changement';
        }
    });

    // Sauvegarde des préférences
    document.getElementById('saveNotifBtn').addEventListener('click', async () => {
        const notif_email = document.getElementById('notifEmail').checked ? 1 : 0;
        const notif_rappel = document.getElementById('notifRappel').checked ? 1 : 0;
        const res = await apiCall({ action: 'save_preferences' }, 'POST', { notif_email, notif_rappel });
        const msgDiv = document.getElementById('notifMessage');
        if (res.success) {
            msgDiv.style.color = 'green';
            msgDiv.innerText = 'Préférences sauvegardées !';
        } else {
            msgDiv.style.color = 'red';
            msgDiv.innerText = res.error || 'Erreur';
        }
    });
}

function showMessage(msg, isError = false) {
    const toast = document.createElement('div');
    toast.className = 'message-toast';
    toast.style.background = isError ? '#c44536' : '#2A9D8F';
    toast.innerText = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m){
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// ================= NAVIGATION =================
document.querySelectorAll('.view-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentView = btn.dataset.view;
        activeManagement = null;
        loadAgenda();
    });
});

document.querySelectorAll('.manage-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
        document.querySelectorAll('.manage-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeManagement = btn.dataset.manage;
        if (activeManagement === 'working-hours') await loadWorkingHours();
        else if (activeManagement === 'block-dates') await loadBlockDates();
        else if (activeManagement === 'settings') await loadSettings();
        else { managementContainer.innerHTML = '<div style="padding:40px; text-align:center;">Paramètres à venir</div>'; managementContainer.style.display='block'; agendaContainer.style.display='none'; }
    });
});

loadAgenda();