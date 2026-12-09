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
        const middleName = document.getElementById('middleName').value.trim();
        const password = document.getElementById('password').value;

        if (lastName.length < 2 || firstName.length < 2) {
            showMessage('Проверьте введенные данные', 'error');
            return;
        }

        const data = `lastName=${encodeURIComponent(lastName)}&firstName=${encodeURIComponent(firstName)}&middleName=${encodeURIComponent(middleName)}&password=${encodeURIComponent(password)}`;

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
                localStorage.setItem('userName', res.userName);
                setTimeout(() => window.location.href = 'dashboard.html', 1000);
            } else {
                showMessage(res.error || 'Неверные данные', 'error');
            }
        })
        .catch(err => {
            console.error(err);
            showMessage('Сервер недоступен. Запустите run.bat', 'error');
        });
    });
})();