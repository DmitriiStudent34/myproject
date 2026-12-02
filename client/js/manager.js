
const managerInfo = document.getElementById('managerInfo');
const logoutButton = document.getElementById('logoutButton');

let appealsLoaded = false;
let employeesLoaded = false;

// Экранирование HTML
function escapeHtml(value) {
    if (value === null || value === undefined) {
        return '';
    }

    return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}

// Форматирование даты
function formatDate(value) {
    if (!value) return 'Не указана';

    return new Date(value).toLocaleDateString('ru-RU', {
        timeZone: 'UTC'
    });
}

// Проверка пользователя
async function checkUser() {
    try {
        const response = await fetch('/api/auth/me', {
            credentials: 'include'
        });

        if (!response.ok) {
            window.location.href = '/index.html';
            return;
        }

        const data = await response.json();

        if (data.user.role_code !== 'MANAGER') {
            window.location.href = '/index.html';
            return;
        }

        await loadManagerProfile();
        await loadStatistics();

    } catch (error) {
        console.error('Ошибка проверки пользователя:', error);
    }
}

// Загрузка профиля руководителя
async function loadManagerProfile() {
    try {
        const response = await fetch('/api/manager/profile', {
            credentials: 'include'
        });

        if (!response.ok) {
            throw new Error('Ошибка загрузки профиля');
        }

        const data = await response.json();

        managerInfo.textContent = data.fullName
            ? `Пользователь системы: ${data.fullName} — ${data.position || 'Руководитель'}`
            : 'Личный кабинет руководителя';

    } catch (error) {
        console.error('Ошибка загрузки профиля:', error);
    }
}

// Загрузка статистики
async function loadStatistics() {
    const container = document.getElementById('statisticsContent');

    try {
        const response = await fetch('/api/manager/statistics', {
            credentials: 'include'
        });

        if (!response.ok) {
            throw new Error('Ошибка загрузки статистики');
        }

        const data = await response.json();
        const statistics = data.statistics;

        if (!statistics) {
            throw new Error('Нет данных статистики');
        }

        container.innerHTML = `
            <div class="manager-statistics">

                <div class="stat-card">
                    <div class="stat-card-title">Всего обращений</div>
                    <div class="stat-card-value">${statistics.total_appeals}</div>
                </div>

                <div class="stat-card">
                    <div class="stat-card-title">Новые</div>
                    <div class="stat-card-value">${statistics.new_appeals}</div>
                </div>

                <div class="stat-card">
                    <div class="stat-card-title">В обработке</div>
                    <div class="stat-card-value">${statistics.processing_appeals}</div>
                </div>

                <div class="stat-card">
                    <div class="stat-card-title">Обработанные</div>
                    <div class="stat-card-value">${statistics.completed_appeals}</div>
                </div>

                <div class="stat-card">
                    <div class="stat-card-title">Без статуса</div>
                    <div class="stat-card-value">${statistics.without_status}</div>
                </div>

            </div>
        `;

    } catch (error) {
        console.error('Ошибка загрузки статистики:', error);
        container.textContent = 'Не удалось загрузить статистику.';
    }
}

// Загрузка списка обращений
async function loadAppeals() {
    const container = document.getElementById('appealsContent');

    try {
        const response = await fetch('/api/manager/appeals', {
            credentials: 'include'
        });

        if (!response.ok) {
            throw new Error('Ошибка загрузки обращений');
        }

        const data = await response.json();
        const appeals = data.appeals || [];

        if (!appeals.length) {
            container.textContent = 'Обращения отсутствуют.';
            appealsLoaded = true;
            return;
        }

        let html = `
            <div class="appeals-table-wrapper">
                <table class="appeals-table">
                    <thead>
                        <tr>
                            <th>№</th>
                            <th>Дата</th>
                            <th>Родитель</th>
                            <th>Категория</th>
                            <th>Сотрудник</th>
                            <th>Статус</th>
                            <th>Действие</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        appeals.forEach(appeal => {
            html += `
                <tr>
                    <td>${escapeHtml(appeal.regnumber)}</td>
                    <td>${formatDate(appeal.regdt)}</td>
                    <td>${escapeHtml(appeal.parent_name || 'Не указан')}</td>
                    <td>${escapeHtml(appeal.category || 'Не указана')}</td>
                    <td>${escapeHtml(appeal.employee_name || 'Не назначен')}</td>
                    <td>${escapeHtml(appeal.status || 'Не указан')}</td>
                    <td>
                        <button
                            class="appeal-details-button"
                            data-appeal-id="${escapeHtml(appeal.id)}">
                            Подробности
                        </button>
                    </td>
                </tr>
            `;
        });

        html += `
                    </tbody>
                </table>
            </div>
        `;

        container.innerHTML = html;
        appealsLoaded = true;

    } catch (error) {
        console.error('Ошибка загрузки обращений:', error);
        container.textContent = 'Не удалось загрузить список обращений.';
    }
}

// Загрузка сотрудников
async function loadEmployees() {
    const container = document.getElementById('employeesContent');

    try {
        const response = await fetch('/api/manager/employees', {
            credentials: 'include'
        });

        if (!response.ok) {
            throw new Error('Ошибка загрузки сотрудников');
        }

        const data = await response.json();
        const employees = data.employees || [];

        if (!employees.length) {
            container.textContent = 'Сотрудники не найдены.';
            employeesLoaded = true;
            return;
        }

        let html = `
            <div class="appeals-table-wrapper">
                <table class="appeals-table">
                    <thead>
                        <tr>
                            <th>ФИО сотрудника</th>
                            <th>Дата рождения</th>
                            <th>Рабочий телефон</th>
                            <th>Должность</th>
                            <th>Обращения</th>
                            <th>Ответы</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        employees.forEach(employee => {
            html += `
                <tr>
                    <td>${escapeHtml(employee.fullName)}</td>
                    <td>${formatDate(employee.birthdt)}</td>
                    <td>${escapeHtml(employee.wrkphone || 'Не указан')}</td>
                    <td>${escapeHtml(employee.position || 'Не указана')}</td>
                    <td>${escapeHtml(employee.appeal_count ?? 0)}</td>
                    <td>${escapeHtml(employee.message_count ?? 0)}</td>
                </tr>
            `;
        });

        html += `
                    </tbody>
                </table>
            </div>
        `;

        container.innerHTML = html;
        employeesLoaded = true;

    } catch (error) {
        console.error('Ошибка загрузки сотрудников:', error);
        container.textContent = 'Не удалось загрузить список сотрудников.';
    }
}

// Переключение вкладок
document.querySelectorAll('.manager-tab').forEach(tab => {
    tab.addEventListener('click', async () => {

        document.querySelectorAll('.manager-tab').forEach(item => {
            item.classList.remove('active');
        });

        document.querySelectorAll('.manager-section').forEach(section => {
            section.classList.remove('active');
        });

        tab.classList.add('active');

        const sectionId = tab.dataset.tab;
        document.getElementById(sectionId).classList.add('active');

        if (sectionId === 'appeals' && !appealsLoaded) {
            await loadAppeals();
        }

        if (sectionId === 'employees' && !employeesLoaded) {
            await loadEmployees();
        }
    });
});

// Открытие страницы с обращением
document.getElementById('appealsContent')
    .addEventListener('click', event => {

        const button = event.target.closest('.appeal-details-button');

        if (!button) return;

        const appealId = button.dataset.appealId;

        window.location.href =
            `/pages/appeal-details.html?id=${encodeURIComponent(appealId)}`;
    });

// Выход из системы
logoutButton.addEventListener('click', async () => {
    try {
        await fetch('/api/auth/logout', {
            method: 'POST',
            credentials: 'include'
        });

        window.location.href = '/index.html';

    } catch (error) {
        console.error('Ошибка выхода:', error);
    }
});

// Запуск приложения
checkUser();
