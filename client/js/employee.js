
const API_URL = '/api/employee';

let currentAppealId = null;
let allAppeals = [];
let categoryOptions = [];

// --------------------------------------------------
// Вспомогательные функции
// --------------------------------------------------

function escapeHtml(value) {
    if (value === null || value === undefined) return '';

    return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}

function formatDate(value) {
    if (!value) return '—';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return '—';

    return date.toLocaleDateString('ru-RU');
}

function formatDateTime(value) {
    if (!value) return '—';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return '—';

    return date.toLocaleString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function getStatusClass(status) {
    const value = String(status || '').toLowerCase();

    if (value.includes('нов')) {
        return 'employee-status-new';
    }

    if (
        value.includes('работ') ||
        value.includes('процесс') ||
        value.includes('рассмотр')
    ) {
        return 'employee-status-work';
    }

    if (
        value.includes('ожид') ||
        value.includes('ответ')
    ) {
        return 'employee-status-wait';
    }

    if (
        value.includes('заверш') ||
        value.includes('закрыт') ||
        value.includes('решен')
    ) {
        return 'employee-status-done';
    }

    return '';
}

function statusHtml(status) {
    return `
        <span class="employee-status ${getStatusClass(status)}">
            ${escapeHtml(status || 'Не указан')}
        </span>
    `;
}

function showMessage(elementId, message, type = 'error') {
    const element = document.getElementById(elementId);

    if (!element) return;

    element.className = type === 'success'
        ? 'employee-success'
        : 'employee-error';

    element.textContent = message;
    element.style.display = 'block';
}

function clearMessage(elementId) {
    const element = document.getElementById(elementId);

    if (!element) return;

    element.textContent = '';
    element.style.display = 'none';
}

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        credentials: 'include',
        ...options,
        headers: {
            ...(options.headers || {})
        }
    });

    let data = {};

    try {
        data = await response.json();
    } catch {
        data = {};
    }

    if (!response.ok) {
        throw new Error(
            data.message || 'Ошибка выполнения запроса'
        );
    }

    return data;
}

// --------------------------------------------------
// Переключение разделов
// --------------------------------------------------

function showSection(sectionName) {
    document.querySelectorAll('.employee-section').forEach(section => {
        section.style.display = 'none';
    });

    const target = document.getElementById(
        `section-${sectionName}`
    );

    if (target) {
        target.style.display = 'block';
    }

    document.querySelectorAll('.employee-tab').forEach(button => {
        button.classList.toggle(
            'active',
            button.dataset.section === sectionName
        );
    });

    if (sectionName === 'overview') {
        loadDashboard();
    }

    if (sectionName === 'appeals') {
        loadAppeals();
    }

    if (sectionName === 'profile') {
        loadProfile();
    }
}

// --------------------------------------------------
// Профиль сотрудника
// --------------------------------------------------

async function loadProfile() {
    const container = document.getElementById('profileInfo');

    if (!container) return;

    try {
        const data = await apiRequest(`${API_URL}/profile`);

        const employee = data.employee || data;

        const fullName = employee.fullName || [
            employee.lstnm,
            employee.frstnm,
            employee.mddlnm
        ].filter(Boolean).join(' ');

        const position = employee.position || '—';
        const workPhone = employee.phone || employee.wrkphone || '—';

        const fields = [
            ['ФИО', fullName],
            ['Должность', position],
            ['Рабочий телефон', workPhone]
        ];

        container.innerHTML = fields.map(([label, value]) => `
            <div class="employee-detail-item">
                <div class="employee-detail-label">
                    ${escapeHtml(label)}
                </div>
                <div class="employee-detail-value">
                    ${escapeHtml(value || '—')}
                </div>
            </div>
        `).join('');

        const headerName = document.getElementById('headerEmployeeName');

        if (headerName) {
            headerName.textContent = fullName || 'Сотрудник';
        }

    } catch (error) {
        container.innerHTML = `
            <div class="employee-error">
                ${escapeHtml(error.message)}
            </div>
        `;
    }
}

// --------------------------------------------------
// Главная страница и статистика
// --------------------------------------------------

async function loadDashboard() {
    try {
        const data = await apiRequest(`${API_URL}/dashboard`);

        const stats = data.statistics || data.stats || data;

        setText('statTotal', stats.total ?? 0);
        setText('statNew', stats.new ?? stats.new_count ?? 0);
        setText('statProgress', stats.inProgress ?? stats.in_progress ?? 0);
        setText('statWaiting', stats.waiting ?? stats.waiting_count ?? 0);
        setText('statCompleted', stats.completed ?? stats.completed_count ?? 0);

        renderRecentAppeals(
            data.recentAppeals || data.recent || []
        );

    } catch (error) {
        console.error('Ошибка загрузки статистики:', error);
    }
}

function setText(elementId, value) {
    const element = document.getElementById(elementId);

    if (element) {
        element.textContent = value;
    }
}

function renderRecentAppeals(appeals) {
    const tbody = document.getElementById('recentAppealsBody');

    if (!tbody) return;

    if (!appeals.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5">
                    <div class="employee-empty">
                        Обращений пока нет
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = appeals.map(appeal => `
        <tr>
            <td>${escapeHtml(appeal.regnumber || appeal.id)}</td>
            <td>${escapeHtml(appeal.category || '—')}</td>
            <td>${escapeHtml(formatDate(appeal.regdt))}</td>
            <td>${statusHtml(appeal.status)}</td>
            <td>
                <button
                    class="employee-table-action"
                    data-appeal-id="${Number(appeal.id)}"
                    type="button"
                >
                    Подробнее
                </button>
            </td>
        </tr>
    `).join('');

    tbody.querySelectorAll('[data-appeal-id]').forEach(button => {
        button.addEventListener('click', () => {
            openAppeal(Number(button.dataset.appealId));
        });
    });
}

// --------------------------------------------------
// Список обращений
// --------------------------------------------------

async function loadAppeals() {
    const tbody = document.getElementById('appealsBody');

    if (!tbody) return;

    tbody.innerHTML = `
        <tr>
            <td colspan="8">
                <div class="employee-empty">
                    Загрузка обращений...
                </div>
            </td>
        </tr>
    `;

    try {
        const params = new URLSearchParams();

        const search = document.getElementById('searchAppeal')?.value.trim();
        const status = document.getElementById('filterStatus')?.value;
        const category = document.getElementById('filterCategory')?.value;

        if (search) params.set('search', search);
        if (status) params.set('status', status);
        if (category) params.set('category', category);

        const query = params.toString();

        const data = await apiRequest(
            `${API_URL}/appeals${query ? `?${query}` : ''}`
        );

        allAppeals = data.appeals || [];

        updateCategoryOptions(allAppeals);
        renderAppeals(allAppeals);

    } catch (error) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8">
                    <div class="employee-error">
                        ${escapeHtml(error.message)}
                    </div>
                </td>
            </tr>
        `;
    }
}

function updateCategoryOptions(appeals) {
    const select = document.getElementById('filterCategory');

    if (!select) return;

    const currentValue = select.value;

    appeals.forEach(appeal => {
        if (appeal.category) {
            categoryOptions.push(appeal.category);
        }
    });

    categoryOptions = [...new Set(categoryOptions)].sort();

    select.innerHTML = `
        <option value="">Все категории</option>
        ${categoryOptions.map(category => `
            <option value="${escapeHtml(category)}">
                ${escapeHtml(category)}
            </option>
        `).join('')}
    `;

    if (categoryOptions.includes(currentValue)) {
        select.value = currentValue;
    }
}

function renderAppeals(appeals) {
    const tbody = document.getElementById('appealsBody');

    if (!tbody) return;

    if (!appeals.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8">
                    <div class="employee-empty">
                        Обращения не найдены
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = appeals.map(appeal => `
        <tr>
            <td>${escapeHtml(appeal.regnumber || appeal.id)}</td>

            <td>${escapeHtml(formatDate(appeal.regdt))}</td>

            <td>${escapeHtml(appeal.parent_name || '—')}</td>

            <td>${escapeHtml(appeal.parent_phone || '—')}</td>

            <td>${escapeHtml(appeal.category || '—')}</td>

            <td>${escapeHtml(appeal.topic || '—')}</td>

            <td>${statusHtml(appeal.status)}</td>

            <td>
                <button
                    class="employee-table-action"
                    data-appeal-id="${Number(appeal.id)}"
                    type="button"
                >
                    Подробнее
                </button>
            </td>
        </tr>
    `).join('');

    tbody.querySelectorAll('[data-appeal-id]').forEach(button => {
        button.addEventListener('click', () => {
            openAppeal(Number(button.dataset.appealId));
        });
    });
}

// --------------------------------------------------
// Подробности обращения
// --------------------------------------------------

async function openAppeal(appealId) {
    currentAppealId = appealId;

    showSectionWithoutReload('appeal-details');

    setText('detailTitle', `Обращение № ${appealId}`);

    const info = document.getElementById('appealInfo');
    const appealText = document.getElementById('appealText');

    if (info) {
        info.innerHTML = `
            <div class="employee-empty">
                Загрузка информации...
            </div>
        `;
    }

    if (appealText) {
        appealText.textContent = '';
    }

    clearMessage('statusMessage');
    clearMessage('messageResult');

    try {
        const data = await apiRequest(
            `${API_URL}/appeals/${appealId}`
        );

        const appeal = data.appeal || data;

        const fields = [
            ['Регистрационный номер', appeal.regnumber],
            ['Дата регистрации', formatDate(appeal.regdt)],
            ['ФИО родителя', appeal.parent_name],
            ['Телефон родителя', appeal.parent_phone],
            ['Категория', appeal.category],
            ['Тема', appeal.topic],
            ['Приоритет', appeal.priority],
            ['Статус', appeal.status]
        ];

        if (info) {
            info.innerHTML = fields.map(([label, value]) => `
                <div class="employee-detail-item">
                    <div class="employee-detail-label">
                        ${escapeHtml(label)}
                    </div>
                    <div class="employee-detail-value">
                        ${escapeHtml(value || '—')}
                    </div>
                </div>
            `).join('');
        }

        if (appealText) {
            appealText.textContent =
                appeal.apptxt || 'Текст обращения отсутствует';
        }

        const statusSelect = document.getElementById('statusSelect');

        if (statusSelect && appeal.statusid !== undefined) {
            statusSelect.value = String(appeal.statusid);
        }

        await Promise.all([
            loadAppealHistory(appealId),
            loadMessages(appealId)
        ]);

    } catch (error) {
        if (info) {
            info.innerHTML = `
                <div class="employee-error">
                    ${escapeHtml(error.message)}
                </div>
            `;
        }
    }
}

function showSectionWithoutReload(sectionName) {
    document.querySelectorAll('.employee-section').forEach(section => {
        section.style.display = 'none';
    });

    const target = document.getElementById(
        `section-${sectionName}`
    );

    if (target) {
        target.style.display = 'block';
    }

    document.querySelectorAll('.employee-tab').forEach(button => {
        button.classList.remove('active');
    });
}

// --------------------------------------------------
// История изменения статусов
// --------------------------------------------------

async function loadAppealHistory(appealId) {
    const container = document.getElementById('appealHistory');

    if (!container) return;

    try {
        const data = await apiRequest(
            `${API_URL}/appeals/${appealId}/history`
        );

        const history = data.history || [];

        if (!history.length) {
            container.innerHTML = `
                <div class="employee-empty">
                    История изменений отсутствует
                </div>
            `;
            return;
        }

        container.innerHTML = history.map(item => `
            <div class="employee-detail-item">
                <div class="employee-detail-label">
                    ${escapeHtml(formatDateTime(item.changedat))}
                </div>
                <div class="employee-detail-value">
                    ${statusHtml(item.status)}
                </div>
            </div>
        `).join('');

    } catch (error) {
        container.innerHTML = `
            <div class="employee-error">
                ${escapeHtml(error.message)}
            </div>
        `;
    }
}

// --------------------------------------------------
// Сообщения по обращению
// --------------------------------------------------

async function loadMessages(appealId) {
    const container = document.getElementById('messagesList');

    if (!container) return;

    try {
        const data = await apiRequest(
            `${API_URL}/appeals/${appealId}/messages`
        );

        const messages = data.messages || [];

        if (!messages.length) {
            container.innerHTML = `
                <div class="employee-empty">
                    Ответов пока нет
                </div>
            `;
            return;
        }

        container.innerHTML = messages.map(message => `
            <div class="employee-message">
                <div class="employee-message-meta">
                    ${escapeHtml(message.employee_name || 'Сотрудник')}
                    · ${escapeHtml(formatDateTime(message.sentat))}
                </div>
                <div class="employee-message-text">
                    ${escapeHtml(message.mtxt)}
                </div>
            </div>
        `).join('');

    } catch (error) {
        container.innerHTML = `
            <div class="employee-error">
                ${escapeHtml(error.message)}
            </div>
        `;
    }
}

// --------------------------------------------------
// Изменение статуса обращения
// --------------------------------------------------

async function changeAppealStatus() {
    if (!currentAppealId) return;

    const statusSelect = document.getElementById('statusSelect');

    if (!statusSelect) return;

    const statusId = Number(statusSelect.value);

    if (!statusId) {
        showMessage('statusMessage', 'Выберите статус');
        return;
    }

    try {
        await apiRequest(
            `${API_URL}/appeals/${currentAppealId}/status`,
            {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    statusId: statusId
                })
            }
        );

        showMessage(
            'statusMessage',
            'Статус обращения успешно изменён',
            'success'
        );

        await Promise.all([
            openAppeal(currentAppealId),
            loadDashboard(),
            loadAppeals()
        ]);

    } catch (error) {
        showMessage('statusMessage', error.message);
    }
}

// --------------------------------------------------
// Отправка ответа
// --------------------------------------------------

async function sendMessage(event) {
    event.preventDefault();

    if (!currentAppealId) return;

    const textarea = document.getElementById('messageText');

    if (!textarea) return;

    const message = textarea.value.trim();

    if (!message) {
        showMessage('messageResult', 'Введите текст ответа');
        return;
    }

    try {
        await apiRequest(
            `${API_URL}/appeals/${currentAppealId}/messages`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    message: message
                })
            }
        );

        textarea.value = '';

        showMessage(
            'messageResult',
            'Ответ успешно отправлен',
            'success'
        );

        await loadMessages(currentAppealId);

    } catch (error) {
        showMessage('messageResult', error.message);
    }
}

// --------------------------------------------------
// Выход из системы
// --------------------------------------------------

async function logout() {
    try {
        await fetch('/api/auth/logout', {
            method: 'POST',
            credentials: 'include'
        });
    } catch (error) {
        console.error('Ошибка выхода:', error);
    }

    window.location.href = '/index.html';
}

// --------------------------------------------------
// Инициализация страницы
// --------------------------------------------------

document.addEventListener('DOMContentLoaded', () => {

    document.querySelectorAll('.employee-tab').forEach(button => {
        button.addEventListener('click', () => {
            showSection(button.dataset.section);
        });
    });

    document.getElementById('logoutButton')
        ?.addEventListener('click', logout);

    document.getElementById('filterButton')
        ?.addEventListener('click', loadAppeals);

    document.getElementById('resetFilterButton')
        ?.addEventListener('click', () => {
            const search = document.getElementById('searchAppeal');
            const status = document.getElementById('filterStatus');
            const category = document.getElementById('filterCategory');

            if (search) search.value = '';
            if (status) status.value = '';
            if (category) category.value = '';

            loadAppeals();
        });

    document.getElementById('searchAppeal')
        ?.addEventListener('keydown', event => {
            if (event.key === 'Enter') {
                loadAppeals();
            }
        });

    document.getElementById('backToAppeals')
        ?.addEventListener('click', () => {
            showSection('appeals');
        });

    document.getElementById('changeStatusButton')
        ?.addEventListener('click', changeAppealStatus);

    document.getElementById('messageForm')
        ?.addEventListener('submit', sendMessage);

    loadProfile();
    loadDashboard();
});
