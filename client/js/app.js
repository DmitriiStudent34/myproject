
const loginForm = document.getElementById('loginForm');
const formMessage = document.getElementById('formMessage');

loginForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    const login = document.getElementById('login').value.trim();
    const password = document.getElementById('password').value;

    formMessage.hidden = false;
    formMessage.textContent = 'Проверка данных...';
    formMessage.className = 'form-message';

    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({ login, password })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Ошибка авторизации');
        }

        formMessage.textContent = 'Вход выполнен';
        formMessage.className = 'form-message form-message--success';

        // Переход в раздел в зависимости от роли
        const rolePages = {
            PARENT: '/pages/parent.html',
            EMPLOYEE: '/pages/employee.html',
            MANAGER: '/pages/manager.html',
            ADMIN: '/pages/admin.html'
        };

        const page = rolePages[data.user.role_code];

        if (page) {
            setTimeout(() => {
                window.location.href = page;
            }, 500);
        } else {
            formMessage.textContent = 'Для этой роли раздел не настроен';
        }

    } catch (error) {
        formMessage.textContent = error.message;
        formMessage.className = 'form-message form-message--error';
    }
});
