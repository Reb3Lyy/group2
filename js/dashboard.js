document.addEventListener('DOMContentLoaded', () => {
    const name = localStorage.getItem('userName') || 'Оператор';
    const welcome = document.getElementById('welcome-msg');
    if (welcome) welcome.textContent = `Привет, ${name}`;
});