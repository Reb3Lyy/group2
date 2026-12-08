(function() {
    const form = document.getElementById('register-form');
    if (!form) return;

    const message = document.getElementById('message');
    const toast = document.getElementById('toast');
    const toastText = document.getElementById('toast-text');
    let toastTimer = null;

    // === КИБЕР-ОЧИСТКА ВВОДА ===
    function cyberClean(str, allowDigits = false) {
        // Разрешаем только рус/анг буквы, пробелы, дефисы
        // Если allowDigits=true (для пароля), добавляем цифры
        const regex = allowDigits 
            ? /[^\w\sа-яА-ЯёЁ\-]/g 
            : /[^\D\sа-яА-ЯёЁ\-]/g; // \D = не цифры (только для пароля логика ниже)
            
        // Для имени/фамилии: только буквы
        if (!allowDigits) return str.replace(/[^a-zA-Zа-яА-ЯёЁ\s\-]/g, '').trim();
        // Для пароля: оставляем как есть, но убираем лишние пробелы по краям
        return str.trim();
    }

    // === УВЕДОМЛЕНИЯ ===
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

    // === ОБРАБОТКА ФОРМЫ ===
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Получаем и чистим данные
        const lastNameInput = document.getElementById('lastName');
        const firstNameInput = document.getElementById('firstName');
        const middleNameInput = document.getElementById('middleName');
        const passwordInput = document.getElementById('password');

        const lastName = cyberClean(lastNameInput.value);
        const firstName = cyberClean(firstNameInput.value);
        const middleName = middleNameInput ? cyberClean(middleNameInput.value) : '';
        const password = passwordInput ? passwordInput.value.trim() : '';

        // Валидация
        if (lastName.length < 2 || firstName.length < 2) {
            showMessage('Имя и фамилия должны быть длиннее 2 символов', 'error');
            return;
        }

        if (password.length < 6) {
            showMessage('Пароль должен быть минимум 6 символов', 'error');
            return;
        }

        // Отправка на сервер
        const data = `lastName=${encodeURIComponent(lastName)}&firstName=${encodeURIComponent(firstName)}&middleName=${encodeURIComponent(middleName)}&password=${encodeURIComponent(password)}`;

        fetch('/api/register', {
            method: 'POST',
            headers: {'Content-Type': 'application/x-www-form-urlencoded'},
            body: data
        })
        .then(r => {
            if (!r.ok) throw new Error('Ошибка сети: ' + r.status);
            return r.json();
        })
        .then(res => {
            console.log("Server response:", res);
            
            if (res.status === 'ok') {
                showMessage('Регистрация успешна! Вход в систему...', 'success');
                
                // Сохраняем имя для дашборда
                localStorage.setItem('userName', `${firstName} ${lastName}`);
                
                // Переход на красивый дашборд
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1200);
                
            } else {
                showMessage(res.error || 'Ошибка регистрации', 'error');
            }
        })
        .catch(err => {
            console.error(err);
            showMessage('Сервер недоступен. Запустите run.bat', 'error');
        });
    });
})();