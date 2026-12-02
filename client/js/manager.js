
const managerInfo = document.getElementById('managerInfo');
const logoutButton = document.getElementById('logoutButton');

// Проверка авторизации
async function checkUser() {
    try {
        const response = await fetch('/api/auth/me', {
            credentials: 'include'
        });

        if (!response.ok) {
            window.location.href = '/';
            return;
        }

        const data = await response.json();

        if (data.user.role_code !== 'MANAGER') {
            window.location.href = '/';
            return;
        }

        await loadManagerProfile();

    } catch (error) {
        managerInfo.textContent = 'Ошибка проверки авторизации';
        console.error(error);
    }
}

// Загрузка профиля руководителя
async function loadManagerProfile() {
    try {
        const response = await fetch('/api/manager/profile', {
            credentials: 'include'
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Ошибка загрузки профиля');
        }

        const manager = data.manager;

        managerInfo.textContent =
            manager.fullName + ' — ' +
            (manager.position || 'Должность не указана');

    } catch (error) {
        managerInfo.textContent = 'Не удалось загрузить профиль';
        console.error(error);
    }
}

// Выход из системы
logoutButton.addEventListener('click', async () => {
    try {
        const response = await fetch('/api/auth/logout', {
            method: 'POST',
            credentials: 'include'
        });

        if (!response.ok) {
            throw new Error('Не удалось выполнить выход');
        }

        window.location.href = '/';

    } catch (error) {
        alert(error.message);
    }
});

// Запуск
checkUser();
