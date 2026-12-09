(function() {
  const form = document.getElementById('register-form');
  if (!form) return;

  // Находим кнопку отправки формы
  const submitBtn = form.querySelector('button[type="submit"]');
  const originalBtnText = submitBtn ? submitBtn.textContent : '';

  const message = document.getElementById('message');
  const toast = document.getElementById('toast');
  const toastText = document.getElementById('toast-text');
  let toastTimer = null;

  // === КИБЕР-ОЧИСТКА ВВОДА ===
  function cyberClean(str, allowDigits = false) {
    if (!allowDigits) return str.replace(/[^a-zA-Zа-яА-ЯёЁ\s\-]/g, '').trim();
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

    // Блокируем кнопку перед отправкой запроса
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Регистрация...';
    }

    const data = `lastName=${encodeURIComponent(lastName)}&firstName=${encodeURIComponent(firstName)}&middleName=${encodeURIComponent(middleName)}&password=${encodeURIComponent(password)}`;

    fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: data
    })
      // Проверка HTTP-статуса
      .then(r => {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(res => {
        console.log("Server response:", res);
        if (res.status === 'ok') {
          showMessage('Регистрация успешна! Вход в систему...', 'success');
          localStorage.setItem('userName', `${firstName} ${lastName}`);
          setTimeout(() => {
            window.location.href = 'dashboard.html';
          }, 1200);
        } else {
          showMessage(res.error || 'Ошибка регистрации', 'error');
          // Разблокируем кнопку, если сервер вернул логическую ошибку
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
          }
        }
      })
      .catch(err => {
        console.error(err);
        // Выводим текст ошибки (включая HTTP-статус, если он сработал)
        showMessage(err.message.startsWith('HTTP') ? `Ошибка сервера (${err.message})` : 'Сервер недоступен. Запустите run.bat', 'error');
        // Разблокируем кнопку при сбое сети или статусе не 2xx
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
      });
  });
})();
