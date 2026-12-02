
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
        await loadStatistics();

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
            'Пользователь системы: ' +
            manager.fullName + ' — ' +
            (manager.position || 'Должность не указана');

    } catch (error) {
        managerInfo.textContent = 'Не удалось загрузить профиль';
        console.error(error);
    }
}

// Загрузка общей статистики обращений
async function loadStatistics() {
    const statisticsContent =
        document.getElementById('statisticsContent');

    try {
        const response = await fetch('/api/manager/statistics', {
            credentials: 'include'
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || 'Ошибка загрузки статистики'
            );
        }

        const statistics = data.statistics;

        statisticsContent.innerHTML = `
            <div class="manager-statistics">

                <div class="stat-card">
                    <div class="stat-card-title">
                        Всего обращений
                    </div>
                    <div class="stat-card-value">
                        ${statistics.total_appeals}
                    </div>
                </div>

                <div class="stat-card">
                    <div class="stat-card-title">
                        Новые обращения
                    </div>
                    <div class="stat-card-value">
                        ${statistics.new_appeals}
                    </div>
                </div>

                <div class="stat-card">
                    <div class="stat-card-title">
                        В обработке
                    </div>
                    <div class="stat-card-value">
                        ${statistics.processing_appeals}
                    </div>
                </div>

                <div class="stat-card">
                    <div class="stat-card-title">
                        Обработанные
                    </div>
                    <div class="stat-card-value">
                        ${statistics.completed_appeals}
                    </div>
                </div>

                <div class="stat-card">
                    <div class="stat-card-title">
                        Без статуса
                    </div>
                    <div class="stat-card-value">
                        ${statistics.without_status}
                    </div>
                </div>

            </div>
        `;

    } catch (error) {
        statisticsContent.textContent =
            'Не удалось загрузить статистику';

        console.error('Ошибка загрузки статистики:', error);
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

// Переключение вкладок в кабинете руководителя
const managerTabs = document.querySelectorAll('.manager-tab');
const managerSections = document.querySelectorAll('.manager-section');

managerTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const targetTab = tab.dataset.tab;

        managerTabs.forEach(item => {
            item.classList.remove('active');
        });

        managerSections.forEach(section => {
            section.classList.remove('active');
        });

        tab.classList.add('active');

        document.getElementById(targetTab).classList.add('active');
    });
});

// Запуск
checkUser();
