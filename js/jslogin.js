// ====== НАСТРОЙКИ ======
const API_BASE = 'http://localhost:8080'; // порт уточните в Server.java

// ====== УТИЛИТЫ ======
function showToast(text) {
    const toast = document.getElementById('toast');
    const toastText = document.getElementById('toast-text');
    if (!toast || !toastText) return;
    toastText.textContent = text;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

function showMessage(text, isError = false) {
    const msg = document.getElementById('message');
    if (!msg) return;
    msg.textContent = text;
    msg.style.color = isError ? '#ff4d6d' : '#00ffa3';
}

// ====== ВХОД ======
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const lastName  = document.getElementById('lastName').value.trim();
        const firstName = document.getElementById('firstName').value.trim();
        const password  = document.getElementById('password').value.trim();

        if (!lastName || !firstName || !password) {
            showMessage('Заполните все поля', true);
            return;
        }

        try {
            const res = await fetch(`${API_BASE}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ lastName, firstName, password })
            });

            const data = await res.json().catch(() => ({}));

            if (res.ok && data.success) {
                localStorage.setItem('user', `${lastName} ${firstName}`);
                showMessage('Вход выполнен! Переход...', false);
                showToast('Добро пожаловать');
                setTimeout(() => { window.location.href = 'dashboard.html'; }, 600);
            } else {
                showMessage(data.message || 'Неверные данные для входа', true);
            }
        } catch (err) {
            console.error('Ошибка входа:', err);
            showMessage('Сервер недоступен', true);
        }
    });
}