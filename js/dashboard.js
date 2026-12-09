document.addEventListener('DOMContentLoaded', () => {
    const name = localStorage.getItem('userName') || 'operator';
    const welcome = document.getElementById('welcome-msg');
    if (welcome) welcome.textContent = name.toLowerCase();
});