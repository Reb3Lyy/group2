document.addEventListener('DOMContentLoaded', () => {
    const name = localStorage.getItem('userName') || 'Гость';
    const el = document.getElementById('user-greeting');
    if (el) el.textContent = `Привет, ${name}!`;
});