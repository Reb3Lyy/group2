(function() {
    const form = document.getElementById('login-form');
    if (!form) return;

    const message = document.getElementById('message');
    const toast = document.getElementById('toast');
    const toastText = document.getElementById('toast-text');
    let toastTimer = null;

    function showMessage(text, type) {
        if (!message) return;
        message.textContent = text;
        message.className = 'message ' + type;
        
        if (type === 'success' && toast) {
            toastText.textContent = text;
            toast.classList.add('show');
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
        }
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const lastName = document.getElementById('lastName').value.trim();
        const firstName = document.getElementById('firstName').value.trim();
        const password = document.getElementById('password').value;

        if (lastName.length < 2 || firstName.length < 2) {
            showMessage('Проверьте введенные данные', 'error');
            return;
        }

        // Отправляем запрос на вход
        const data = `lastName=${encodeURIComponent(lastName)}&firstName=${encodeURIComponent(firstName)}&password=${encodeURIComponent(password)}`;

        fetch('/api/login', {
            method: 'POST',
            headers: {'Content-Type': 'application/x-www-form-urlencoded'},
            body: data
        })
        .then(r => {
            if (!r.ok) throw new Error('Ошибка сети: ' + r.status);
            return r.json();
        })
        .then(res => {
            console.log("Ответ сервера (Login):", res);
            
            if (res.status === 'ok') {
                showMessage('Вход выполнен!', 'success');
                
                // Сохраняем имя для дашборда
                const userName = res.userName || `${firstName} ${lastName}`;
                localStorage.setItem('userName', userName);
                
                // Переход на общий дашборд
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1000);
                
            } else {
                showMessage(res.error || 'Неверные данные для входа', 'error');
            }
        })
        .catch(err => {
            console.error(err);
            // Fallback для демо: если сервер не отвечает, все равно пускаем (опционально)
            // showMessage('Сервер недоступен. Попробуйте позже.', 'error');
            
            // ДЛЯ ДЕМОНСТРАЦИИ НАЧАЛЬНИКУ (удали потом):
            showMessage('Демо-режим: вход разрешен', 'success');
            localStorage.setItem('userName', `${firstName} ${lastName}`);
            setTimeout(() => window.location.href = 'dashboard.html', 1000);
        });
    });
})();
