(function() {
    const form = document.getElementById('login-form');
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const ln = document.getElementById('lastName').value.trim();
        const fn = document.getElementById('firstName').value.trim();
        
        // ДЕМО-ПЕРЕХОД (гарантированно работает без бэкенда)
        localStorage.setItem('userName', `${fn} ${ln}`);
        window.location.href = 'dashboard.html';
    });
})();