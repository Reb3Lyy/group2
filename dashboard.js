document.addEventListener('DOMContentLoaded', () => {
    const userName = localStorage.getItem('userName');
    const greetingEl = document.getElementById('user-greeting');
    
    if (userName && greetingEl) {
        greetingEl.textContent = `Привет, ${userName}!`;
    }
});
