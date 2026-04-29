let currentPage = 'dashboard';

function loadPage(page) {
    fetch(`admin_ajax.php?action=get_${page}`)
        .then(res => res.json())
        .then(data => {
            if (data.error) {
                document.getElementById('adminContent').innerHTML = `<div class="error">${data.error}</div>`;
                return;
            }
            document.getElementById('adminContent').innerHTML = data.html;
            
            if (page === 'dashboard' && data.stats) {
                const canvas = document.getElementById('rdvChart');
                if (canvas) {
                    new Chart(canvas.getContext('2d'), {
                        type: 'bar',
                        data: { labels: data.stats.labels, datasets: [{ label: 'Rendez-vous', data: data.stats.values, backgroundColor: '#1e63b6' }] },
                        options: { responsive: true, scales: { y: { beginAtZero: true, stepSize: 1 } } }
                    });
                }
            }
            
            if (page === 'patients') {
                const input = document.getElementById('searchPatients');
                if (input) {
                    input.addEventListener('keyup', () => {
                        const search = input.value;
                        fetch(`admin_ajax.php?action=get_patients&search=${encodeURIComponent(search)}`)
                            .then(res => res.json())
                            .then(data => {
                                document.getElementById('adminContent').innerHTML = data.html;
                            });
                    });
                }
            }
            
            if (page === 'medecins') {
                const input = document.getElementById('searchMedecins');
                if (input) {
                    input.addEventListener('keyup', () => {
                        const search = input.value;
                        fetch(`admin_ajax.php?action=get_medecins&search=${encodeURIComponent(search)}`)
                            .then(res => res.json())
                            .then(data => {
                                document.getElementById('adminContent').innerHTML = data.html;
                            });
                    });
                }
            }
            
            if (page === 'notifications') {
                const form = document.getElementById('notifForm');
                if (form) {
                    form.addEventListener('submit', (e) => {
                        e.preventDefault();
                        const formData = new FormData(form);
                        const data = {
                            titre: formData.get('titre'),
                            message: formData.get('message'),
                            destinataire: formData.get('destinataire')
                        };
                        fetch('admin_ajax.php?action=send_notification', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(data)
                        })
                        .then(res => res.json())
                        .then(res => {
                            alert(res.message);
                            if (res.success) loadPage('notifications');
                        });
                    });
                }
            }
            
            if (page === 'conflits') {
                // Rien de spécial
            }
        })
        .catch(err => {
            console.error(err);
            document.getElementById('adminContent').innerHTML = '<div class="error">Erreur réseau</div>';
        });
}

window.toggleUser = (type, id, action) => {
    alert(`Fonction à implémenter : ${action} ${type} ${id}`);
};

window.annulerRdv = (rdvId) => {
    if (confirm('Annuler ce rendez-vous ?')) {
        alert('Rendez-vous annulé');
    }
};

window.resoudreConflit = (id) => {
    fetch('admin_ajax.php?action=resoudre_conflit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) loadPage('conflits');
        else alert('Erreur lors de la résolution');
    });
};

// Navigation
document.querySelectorAll('.admin-sidebar nav a[data-page]').forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        document.querySelectorAll('.admin-sidebar nav a').forEach(a => a.classList.remove('active'));
        link.classList.add('active');
        loadPage(link.dataset.page);
    });
});

document.getElementById('logoutAdmin')?.addEventListener('click', () => {
    if (confirm('Se déconnecter ?')) window.location.href = 'admin_logout.php';
});

loadPage('dashboard');