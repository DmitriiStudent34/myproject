
const loginForm = document.getElementById('loginForm');
const formMessage = document.getElementById('formMessage');

loginForm.addEventListener('submit', function (event) {
    event.preventDefault();

    formMessage.textContent =
        'Страница работает';

    formMessage.className = 'form-message form-message--success';
    formMessage.hidden = false;
});
