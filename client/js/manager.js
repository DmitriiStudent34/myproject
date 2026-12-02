
const managerInfo = document.getElementById('managerInfo');
const logoutButton = document.getElementById('logoutButton');

let appealsLoaded = false;
let employeesLoaded = false;
let reportsLoaded = false;


// =====================================================
// ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// =====================================================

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


// Форматирование числа
function formatNumber(value) {
    const number = Number(value);

    if (!Number.isFinite(number)) {
        return '0';
    }

    return number.toLocaleString('ru-RU');
}


// Форматирование времени обработки
function formatDuration(hours) {
    if (hours === null || hours === undefined) {
        return 'Нет данных';
    }

    const value = Number(hours);

    if (!Number.isFinite(value)) {
        return 'Нет данных';
    }

    if (value < 24) {
        return `${value.toLocaleString('ru-RU')} ч.`;
    }

    const days = Math.floor(value / 24);
    const remainingHours = Math.round(value % 24);

    return `${days} дн. ${remainingHours} ч.`;
}


// =====================================================
// ПРОВЕРКА ПОЛЬЗОВАТЕЛЯ
// =====================================================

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


// =====================================================
// ПРОФИЛЬ РУКОВОДИТЕЛЯ
// =====================================================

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
        managerInfo.textContent = 'Личный кабинет руководителя';
    }
}


// =====================================================
// ОБЩАЯ СТАТИСТИКА
// =====================================================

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
                    <div class="stat-card-value">
                        ${formatNumber(statistics.total_appeals)}
                    </div>
                </div>

                <div class="stat-card">
                    <div class="stat-card-title">Новые</div>
                    <div class="stat-card-value">
                        ${formatNumber(statistics.new_appeals)}
                    </div>
                </div>

                <div class="stat-card">
                    <div class="stat-card-title">В обработке</div>
                    <div class="stat-card-value">
                        ${formatNumber(statistics.processing_appeals)}
                    </div>
                </div>

                <div class="stat-card">
                    <div class="stat-card-title">Обработанные</div>
                    <div class="stat-card-value">
                        ${formatNumber(statistics.completed_appeals)}
                    </div>
                </div>

                <div class="stat-card">
                    <div class="stat-card-title">Без статуса</div>
                    <div class="stat-card-value">
                        ${formatNumber(statistics.without_status)}
                    </div>
                </div>

            </div>
        `;

    } catch (error) {
        console.error('Ошибка загрузки статистики:', error);
        container.textContent = 'Не удалось загрузить статистику.';
    }
}


// =====================================================
// СПИСОК ОБРАЩЕНИЙ
// =====================================================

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


// =====================================================
// СПИСОК СОТРУДНИКОВ
// =====================================================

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
                    <td>${formatNumber(employee.appeal_count)}</td>
                    <td>${formatNumber(employee.message_count)}</td>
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


// =====================================================
// ФОРМИРОВАНИЕ ОТЧЁТОВ
// =====================================================

async function loadReports() {
    const container = document.getElementById('reportsContent');

    const from = document.getElementById('reportFrom').value;
    const to = document.getElementById('reportTo').value;

    if (from && to && from > to) {
        container.innerHTML = `
            <p class="report-message">
                Начальная дата не может быть позже конечной.
            </p>
        `;
        return;
    }

    container.textContent = 'Формирование отчёта...';

    try {
        const params = new URLSearchParams();

        if (from) params.append('from', from);
        if (to) params.append('to', to);

        const url = '/api/manager/reports' +
            (params.toString() ? `?${params.toString()}` : '');

        const response = await fetch(url, {
            credentials: 'include'
        });

        if (!response.ok) {
            throw new Error('Не удалось получить данные отчёта');
        }

        const data = await response.json();
        const reports = data.reports;

        if (!reports) {
            throw new Error('Сервер не вернул данные отчёта');
        }

        renderReports(reports);
        reportsLoaded = true;

    } catch (error) {
        console.error('Ошибка формирования отчётов:', error);

        container.innerHTML = `
            <p class="report-message">
                Не удалось сформировать отчёт. Проверьте подключение
                к серверу и наличие маршрута /api/manager/reports.
            </p>
        `;
    }
}


// =====================================================
// ОТОБРАЖЕНИЕ ОТЧЁТОВ
// =====================================================

function renderReports(reports) {
    const container = document.getElementById('reportsContent');

    const summary = reports.summary || {};
    const employees = reports.employees || [];
    const duration = reports.duration || {};
    const categories = reports.categories || [];

    let periodText = 'за всё время';

    if (reports.period && (reports.period.from || reports.period.to)) {
        const from = reports.period.from
            ? formatDate(reports.period.from)
            : 'за всё время';

        const to = reports.period.to
            ? formatDate(reports.period.to)
            : 'по настоящее время';

        periodText = `с ${from} по ${to}`;
    }

    let employeesHtml = '';

    if (employees.length) {
        employeesHtml = `
            <div class="report-table-wrapper">
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>Сотрудник</th>
                            <th>Должность</th>
                            <th>Назначено обращений</th>
                            <th>Завершено обращений</th>
                            <th>Количество ответов</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${employees.map(employee => `
                            <tr>
                                <td>${escapeHtml(employee.full_name)}</td>
                                <td>${escapeHtml(employee.position || 'Не указана')}</td>
                                <td>${formatNumber(employee.appeal_count)}</td>
                                <td>${formatNumber(employee.completed_count)}</td>
                                <td>${formatNumber(employee.message_count)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    } else {
        employeesHtml = '<p>Нет данных о работе сотрудников.</p>';
    }

    let categoriesHtml = '';

    if (categories.length) {
        categoriesHtml = `
            <div class="report-table-wrapper">
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>Категория обращения</th>
                            <th>Количество обращений</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${categories.map(category => `
                            <tr>
                                <td>${escapeHtml(category.category)}</td>
                                <td>${formatNumber(category.appeal_count)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    } else {
        categoriesHtml = '<p>Нет данных по категориям.</p>';
    }

    container.innerHTML = `
        <div id="printableReports">

            <h2>Отчёт о работе с обращениями</h2>

            <p class="report-period">
                Период формирования: ${escapeHtml(periodText)}
            </p>

            <div class="report-block">
                <h3>Общая статистика обращений</h3>

                <div class="report-summary">

                    <div class="report-summary-item">
                        Всего обращений
                        <span class="report-summary-value">
                            ${formatNumber(summary.total_appeals)}
                        </span>
                    </div>

                    <div class="report-summary-item">
                        Новые обращения
                        <span class="report-summary-value">
                            ${formatNumber(summary.new_appeals)}
                        </span>
                    </div>

                    <div class="report-summary-item">
                        В обработке
                        <span class="report-summary-value">
                            ${formatNumber(summary.processing_appeals)}
                        </span>
                    </div>

                    <div class="report-summary-item">
                        Завершённые
                        <span class="report-summary-value">
                            ${formatNumber(summary.completed_appeals)}
                        </span>
                    </div>

                    <div class="report-summary-item">
                        Без статуса
                        <span class="report-summary-value">
                            ${formatNumber(summary.without_status)}
                        </span>
                    </div>

                </div>
            </div>

            <div class="report-block">
                <h3>Результаты работы сотрудников</h3>
                ${employeesHtml}
            </div>

            <div class="report-block">
                <h3>Продолжительность обработки обращений</h3>

                <p>
                    Количество завершённых обращений:
                    <strong>${formatNumber(duration.completed_count)}</strong>
                </p>

                <p>
                    Среднее время обработки:
                    <strong>${formatDuration(duration.average_hours)}</strong>
                </p>
            </div>

            <div class="report-block">
                <h3>Распределение обращений по категориям</h3>
                ${categoriesHtml}
            </div>

            <p class="report-period">
                Отчёт сформирован в информационной системе
                учёта обращений родителей.
            </p>

        </div>
    `;
}


// =====================================================
// ПЕРЕКЛЮЧЕНИЕ ВКЛАДОК
// =====================================================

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


// =====================================================
// КНОПКА ФОРМИРОВАНИЯ ОТЧЁТА
// =====================================================

document.getElementById('generateReportsButton')
    .addEventListener('click', async () => {
        await loadReports();
    });


// =====================================================
// ПЕЧАТЬ ОТЧЁТА
// =====================================================

document.getElementById('printReportsButton')
    .addEventListener('click', () => {

        const printableReports = document.getElementById('printableReports');

        if (!printableReports) {
            alert('Сначала сформируйте отчёт.');
            return;
        }

        window.print();
    });


// =====================================================
// ОТКРЫТИЕ ПОДРОБНОСТЕЙ ОБРАЩЕНИЯ
// =====================================================

document.getElementById('appealsContent')
    .addEventListener('click', event => {

        const button = event.target.closest('.appeal-details-button');

        if (!button) return;

        const appealId = button.dataset.appealId;

        window.location.href =
            `/pages/appeal-details.html?id=${encodeURIComponent(appealId)}`;
    });


// =====================================================
// ВЫХОД ИЗ СИСТЕМЫ
// =====================================================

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


// =====================================================
// ЗАПУСК ПРИЛОЖЕНИЯ
// =====================================================

checkUser();
