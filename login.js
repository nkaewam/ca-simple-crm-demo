document.addEventListener('DOMContentLoaded', () => {
    // If already logged in, redirect to dashboard
    if (sessionStorage.getItem('isAuthenticated') === 'true') {
        window.location.href = 'index.html';
        return;
    }

    const loginForm = document.getElementById('login-form');
    const errorMessage = document.getElementById('error-message');

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const usernameInput = document.getElementById('username').value.trim();
        const passwordInput = document.getElementById('password').value;

        if (usernameInput === 'admin' && passwordInput === 'admin123') {
            sessionStorage.setItem('isAuthenticated', 'true');
            window.location.href = 'index.html';
        } else {
            errorMessage.textContent = 'Invalid username or password.';
        }
    });
});