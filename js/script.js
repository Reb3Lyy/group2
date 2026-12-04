const passwordInput = document.getElementById('password'); 
const form = document.getElementById('register-form');
const lastNameInput = document.getElementById('lastName');
const firstNameInput = document.getElementById('firstName');
const middleNameInput = document.getElementById('middleName');
const message = document.getElementById('message');
const toast = document.getElementById('toast');
const toastText = document.getElementById('toast-text');
let toastTimer = null;

function showMessage(text, type) {
    message.textContent = text;
    message.className = 'message ' + type;
    requestAnimationFrame(() => message.classList.add('show'));
    if (type === 'success') {
        toastText.textContent = text;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
}

function clearMessage() {
    message.className = 'message';
    message.textContent = '';
    toast.classList.remove('show');
    clearTimeout(toastTimer);
}

form.addEventListener('submit', (e) => {
    e.preventDefault();
    const lastName = lastNameInput.value.trim();
    const firstName = firstNameInput.value.trim();
    const middleName = middleNameInput.value.trim();
    const password = passwordInput.value;

    lastNameInput.classList.remove('invalid');
    firstNameInput.classList.remove('invalid');
    clearMessage();

    if (lastName.length < 2) {
        lastNameInput.classList.add('invalid');
        showMessage('Фамилия должна содержать минимум 2 символа.', 'error');
        lastNameInput.focus();
        return;
    }
    if (firstName.length < 2) {
        firstNameInput.classList.add('invalid');
        showMessage('Имя должно содержать минимум 2 символа.', 'error');
        firstNameInput.focus();
        return;
    }

    const data = 'lastName=' + encodeURIComponent(lastName) +
                 '&firstName=' + encodeURIComponent(firstName) +
                 '&middleName=' + encodeURIComponent(middleName)+
                 '&password=' + encodeURIComponent(password);

    fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: data
    })
    .then(r => r.json())
    .then(res => {
        if (res.status === 'ok') {
            showMessage('Регистрация успешна!', 'success');
            form.reset();
        } else {
             showMessage('Ошибка: ' + res.error, 'error');
        }
    })
    .catch(() => {
        showMessage('Сервер недоступен', 'error');
    });
});