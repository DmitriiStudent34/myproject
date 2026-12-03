
document.addEventListener('DOMContentLoaded', () => {

    const API = '/api/parent';

    let parentData = null;
    let children = [];
    let appeals = [];
    let referenceData = {
        categories: [],
        topics: [],
        priorities: []
    };

    const $ = (id) => document.getElementById(id);

    // Экранирование текста перед выводом в HTML
    function escapeHTML(value) {
        return String(value ?? '').replace(/[&<>"']/g, (char) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        })[char]);
    }

    function formatDate(value) {
        if (!value) return '—';

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return escapeHTML(value);
        }

        return date.toLocaleDateString('ru-RU');
    }

    function formatDateTime(value) {
        if (!value) return '—';

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return escapeHTML(value);
        }

        return date.toLocaleString('ru-RU');
    }

    function showMessage(element, message, type = 'error') {
        if (!element) return;

        element.className = type === 'success'
            ? 'parent-success'
            : 'parent-error';

        element.textContent = message;
    }

    function clearMessage(element) {
        if (!element) return;

        element.textContent = '';
        element.className = '';
    }

    async function apiRequest(url, options = {}) {
        const response = await fetch(url, {
            credentials: 'include',
            ...options,
            headers: {
                ...(options.body ? {
                    'Content-Type': 'application/json'
                } : {}),
                ...(options.headers || {})
            }
        });

        const data = await response.json().catch(() => ({}));

        if (response.status === 401 || response.status === 403) {
            window.location.href = '/index.html';
            throw new Error('Необходимо авторизоваться');
        }

        if (!response.ok) {
            throw new Error(
                data.message || 'Ошибка выполнения запроса'
            );
        }

        return data;
    }

    // Переключение вкладок
    const tabButtons = document.querySelectorAll('.parent-tab');

    function showTab(tabName) {
        tabButtons.forEach((button) => {
            button.classList.toggle(
                'active',
                button.dataset.tab === tabName
            );
        });

        document.querySelectorAll('.parent-section').forEach((section) => {
            section.classList.remove('active');
        });

        const section = $(`${tabName}Section`);

        if (section) {
            section.classList.add('active');
        }

        if (tabName === 'appeals') {
            loadAppeals();
        }

        if (tabName === 'children') {
            renderChildren();
        }
    }

    tabButtons.forEach((button) => {
        button.addEventListener('click', () => {
            showTab(button.dataset.tab);
        });
    });

    // Профиль родителя и дети
    async function loadProfile() {
        const data = await apiRequest(`${API}/profile`);

        parentData = data.parent;
        children = data.children || [];

        $('parentHeaderName').textContent = parentData.fullName;
        $('welcomeText').textContent =
            `Здравствуйте, ${parentData.fullName}!`;

        renderChildren();
        renderDashboardChildren();
    }

    function renderChildren() {
        const container = $('childrenContainer');

        if (!children.length) {
            container.innerHTML = `
                <div class="parent-empty">
                    К вашей учётной записи пока не привязаны обучающиеся.
                    Обратитесь к администратору системы.
                </div>
            `;
            return;
        }

        container.innerHTML = children.map((child) => {
            const fullName = [
                child.lstnm,
                child.frstnm,
                child.mddlnm
            ].filter(Boolean).join(' ');

            return `
                <article class="parent-child-card">
                    <div class="parent-child-card-title">
                        ${escapeHTML(fullName)}
                    </div>

                    <div class="parent-child-info">
                        <div class="parent-child-info-row">
                            <span>Дата рождения</span>
                            <strong>${formatDate(child.birthdt)}</strong>
                        </div>

                        <div class="parent-child-info-row">
                            <span>Учебная группа</span>
                            <strong>${escapeHTML(child.group_code || 'Не указана')}</strong>
                        </div>

                        <div class="parent-child-info-row">
                            <span>Направление обучения</span>
                            <strong>${escapeHTML(child.group_title || 'Не указано')}</strong>
                        </div>

                        <div class="parent-child-info-row">
                            <span>Год формирования группы</span>
                            <strong>${escapeHTML(child.createdyear || '—')}</strong>
                        </div>
                    </div>
                </article>
            `;
        }).join('');
    }

    function renderDashboardChildren() {
        const container = $('dashboardChildren');

        if (!children.length) {
            container.innerHTML = `
                <div class="parent-empty">
                    Сведения об обучающихся отсутствуют.
                </div>
            `;
            return;
        }

        container.innerHTML = children.map((child) => {
            const fullName = [
                child.lstnm,
                child.frstnm,
                child.mddlnm
            ].filter(Boolean).join(' ');

            return `
                <div class="parent-child-preview-item">
                    <strong>${escapeHTML(fullName)}</strong>
                    <span>${escapeHTML(child.group_code || 'Группа не указана')}</span>
                </div>
            `;
        }).join('');
    }

    // Статистика
    async function loadDashboard() {
        const data = await apiRequest(`${API}/dashboard`);
        const stats = data.statistics || {};

        $('statTotal').textContent = stats.total ?? 0;
        $('statActive').textContent = stats.active ?? 0;
        $('statCompleted').textContent = stats.completed ?? 0;
        $('statAnswers').textContent = stats.with_answers ?? 0;
    }

    // Справочники
    async function loadReferenceData() {
        const data = await apiRequest(`${API}/reference-data`);

        referenceData = data;

        fillSelect(
            $('appealCategory'),
            referenceData.categories,
            'Выберите категорию'
        );

        fillSelect(
            $('appealTopic'),
            referenceData.topics,
            'Выберите тему'
        );

        fillSelect(
            $('appealPriority'),
            referenceData.priorities,
            'Выберите приоритет'
        );
    }

    function fillSelect(select, items, placeholder) {
        select.innerHTML = `
            <option value="">${escapeHTML(placeholder)}</option>
        `;

        items.forEach((item) => {
            const option = document.createElement('option');
            option.value = item.id;
            option.textContent = item.title;
            select.appendChild(option);
        });
    }

    // Обращения
    async function loadAppeals() {
        const tbody = $('appealsTableBody');

        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="parent-empty">
                    Загрузка обращений...
                </td>
            </tr>
        `;

        clearMessage($('appealsMessage'));

        try {
            const data = await apiRequest(`${API}/appeals`);
            appeals = data.appeals || [];
            renderAppeals();

        } catch (error) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" class="parent-empty">
                        ${escapeHTML(error.message)}
                    </td>
                </tr>
            `;
        }
    }

    function getStatusClass(status) {
        switch (status) {
            case 'Новое':
            case 'Зарегистрировано':
                return 'parent-status-new';

            case 'В работе':
                return 'parent-status-work';

            case 'Ожидает уточнения':
                return 'parent-status-wait';

            case 'Рассмотрено':
            case 'Закрыто':
                return 'parent-status-done';

            default:
                return '';
        }
    }

    function renderAppeals() {
        const tbody = $('appealsTableBody');

        const search = $('appealSearch').value
            .trim()
            .toLowerCase();

        const statusFilter = $('appealStatusFilter').value;

        const filtered = appeals.filter((appeal) => {
            const searchText = [
                appeal.regnumber,
                appeal.apptxt,
                appeal.category,
                appeal.topic
            ].join(' ').toLowerCase();

            const matchesSearch = !search ||
                searchText.includes(search);

            const matchesStatus = !statusFilter ||
                appeal.status === statusFilter;

            return matchesSearch && matchesStatus;
        });

        if (!filtered.length) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" class="parent-empty">
                        Обращения не найдены.
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = filtered.map((appeal) => `
            <tr>
                <td>${escapeHTML(appeal.regnumber)}</td>
                <td>${formatDate(appeal.regdt)}</td>
                <td>${escapeHTML(appeal.category || '—')}</td>
                <td>${escapeHTML(appeal.topic || '—')}</td>
                <td>
                    <span class="parent-status ${getStatusClass(appeal.status)}">
                        ${escapeHTML(appeal.status)}
                    </span>
                </td>
                <td>${Number(appeal.answers_count) || 0}</td>
                <td>
                    <button
                        type="button"
                        class="parent-table-action"
                        data-appeal-id="${appeal.id}"
                    >
                        Подробнее
                    </button>
                </td>
            </tr>
        `).join('');
    }

    $('appealSearch').addEventListener('input', renderAppeals);
    $('appealStatusFilter').addEventListener('change', renderAppeals);
    $('refreshAppealsBtn').addEventListener('click', loadAppeals);

    // Подробности обращения, ответы и история
    async function openAppealDetails(appealId) {
        const dialog = $('appealDialog');
        const content = $('appealDialogContent');

        content.innerHTML = '<div class="parent-empty">Загрузка...</div>';
        dialog.showModal();

        try {
            const [appealData, messagesData, historyData] =
                await Promise.all([
                    apiRequest(`${API}/appeals/${appealId}`),
                    apiRequest(`${API}/appeals/${appealId}/messages`),
                    apiRequest(`${API}/appeals/${appealId}/history`)
                ]);

            const appeal = appealData.appeal;
            const messages = messagesData.messages || [];
            const history = historyData.history || [];

            const messagesHTML = messages.length
                ? messages.map((message) => `
                    <div class="parent-message">
                        <div class="parent-message-meta">
                            ${escapeHTML(message.employee_name || 'Сотрудник')}
                            ${message.employee_position
                                ? ` — ${escapeHTML(message.employee_position)}`
                                : ''}
                            · ${formatDateTime(message.sentat)}
                        </div>
                        <div class="parent-message-text">
                            ${escapeHTML(message.mtxt)}
                        </div>
                    </div>
                `).join('')
                : '<div class="parent-empty">Ответов пока нет.</div>';

            const historyHTML = history.length
                ? history.map((item) => `
                    <div class="parent-history-item">
                        <span class="parent-history-status">
                            ${escapeHTML(item.status)}
                        </span>
                        <span class="parent-history-date">
                            ${formatDateTime(item.changedat)}
                        </span>
                    </div>
                `).join('')
                : '<div class="parent-empty">История пока отсутствует.</div>';

            content.innerHTML = `
                <div class="parent-detail-grid">
                    <div class="parent-detail-item">
                        <div class="parent-detail-label">Номер обращения</div>
                        <div class="parent-detail-value">
                            ${escapeHTML(appeal.regnumber)}
                        </div>
                    </div>

                    <div class="parent-detail-item">
                        <div class="parent-detail-label">Дата отправки</div>
                        <div class="parent-detail-value">
                            ${formatDate(appeal.regdt)}
                        </div>
                    </div>

                    <div class="parent-detail-item">
                        <div class="parent-detail-label">Категория</div>
                        <div class="parent-detail-value">
                            ${escapeHTML(appeal.category || '—')}
                        </div>
                    </div>

                    <div class="parent-detail-item">
                        <div class="parent-detail-label">Тема</div>
                        <div class="parent-detail-value">
                            ${escapeHTML(appeal.topic || '—')}
                        </div>
                    </div>

                    <div class="parent-detail-item">
                        <div class="parent-detail-label">Приоритет</div>
                        <div class="parent-detail-value">
                            ${escapeHTML(appeal.priority || '—')}
                        </div>
                    </div>

                    <div class="parent-detail-item">
                        <div class="parent-detail-label">Текущий статус</div>
                        <div class="parent-detail-value">
                            <span class="parent-status ${getStatusClass(appeal.status)}">
                                ${escapeHTML(appeal.status)}
                            </span>
                        </div>
                    </div>

                    <div class="parent-detail-item">
                        <div class="parent-detail-label">Ответственный сотрудник</div>
                        <div class="parent-detail-value">
                            ${escapeHTML(appeal.employee_name || 'Назначается')}
                            ${appeal.employee_position
                                ? ` — ${escapeHTML(appeal.employee_position)}`
                                : ''}
                        </div>
                    </div>
                </div>

                <div class="parent-detail-block">
                    <h3>Текст обращения</h3>
                    <div class="parent-detail-text">
                        ${escapeHTML(appeal.apptxt)}
                    </div>
                </div>

                <div class="parent-detail-block">
                    <h3>Ответы сотрудников</h3>
                    ${messagesHTML}
                </div>

                <div class="parent-detail-block">
                    <h3>История обращения</h3>
                    <div class="parent-history">
                        ${historyHTML}
                    </div>
                </div>
            `;

        } catch (error) {
            content.innerHTML = `
                <div class="parent-error">
                    ${escapeHTML(error.message)}
                </div>
            `;
        }
    }

    $('appealsTableBody').addEventListener('click', (event) => {
        const button = event.target.closest('[data-appeal-id]');

        if (!button) return;

        openAppealDetails(button.dataset.appealId);
    });

    function closeAppealDialog() {
        $('appealDialog').close();
    }

    $('closeAppealDialog').addEventListener('click', closeAppealDialog);
    $('closeAppealDialogBtn').addEventListener('click', closeAppealDialog);

    // Создание обращения
    $('createAppealForm').addEventListener('submit', async (event) => {
        event.preventDefault();

        const message = $('createAppealMessage');
        const button = $('sendAppealBtn');

        clearMessage(message);
        button.disabled = true;
        button.textContent = 'Отправка...';

        const payload = {
            categoryId: $('appealCategory').value,
            topicId: $('appealTopic').value,
            priorityId: $('appealPriority').value,
            text: $('appealText').value.trim()
        };

        try {
            const result = await apiRequest(`${API}/appeals`, {
                method: 'POST',
                body: JSON.stringify(payload)
            });

            showMessage(
                message,
                `${result.message}. Номер обращения: ${result.regNumber}`,
                'success'
            );

            $('createAppealForm').reset();

            await Promise.all([
                loadDashboard(),
                loadAppeals()
            ]);

        } catch (error) {
            showMessage(message, error.message, 'error');

        } finally {
            button.disabled = false;
            button.textContent = 'Отправить обращение';
        }
    });

    $('resetAppealBtn').addEventListener('click', () => {
        clearMessage($('createAppealMessage'));
    });

    // Выход из системы
    $('logoutBtn').addEventListener('click', async () => {
        try {
            await fetch('/api/auth/logout', {
                method: 'POST',
                credentials: 'include'
            });
        } finally {
            window.location.href = '/index.html';
        }
    });

    // Первоначальная загрузка
    async function init() {
        try {
            const auth = await apiRequest('/api/auth/me');

            if (auth.user && auth.user.role_code !== 'PARENT') {
                window.location.href = '/index.html';
                return;
            }

            await Promise.all([
                loadProfile(),
                loadDashboard(),
                loadReferenceData()
            ]);

            await loadAppeals();

        } catch (error) {
            console.error('Ошибка инициализации кабинета родителя:', error);

            if (error.message !== 'Необходимо авторизоваться') {
                alert(error.message);
            }
        }
    }

    init();
});
