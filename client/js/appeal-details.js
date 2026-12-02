
const managerInfo = document.getElementById('managerInfo');
const appealDetails = document.getElementById('appealDetails');
const closeDetailsButton = document.getElementById('closeDetailsButton');

// Получение ID обращения из адресной строки
const params = new URLSearchParams(window.location.search);
const appealId = params.get('id');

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
    if (!value) {
        return 'Не указана';
    }

    return new Date(value).toLocaleString('ru-RU');
}

// Проверка пользователя и загрузка профиля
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
        await loadAppealDetails();

    } catch (error) {
        console.error('Ошибка проверки пользователя:', error);
        appealDetails.textContent = 'Не удалось проверить авторизацию.';
    }
}

// Загрузка профиля руководителя
async function loadManagerProfile() {
    try {
        const response = await fetch('/api/manager/profile', {
            credentials: 'include'
        });

        if (!response.ok) {
            throw new Error('Не удалось загрузить профиль');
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

// Загрузка подробностей обращения
async function loadAppealDetails() {
    if (!appealId) {
        appealDetails.textContent = 'Не указан номер обращения.';
        return;
    }

    try {
        const response = await fetch(
            `/api/manager/appeals/${encodeURIComponent(appealId)}`,
            {
                credentials: 'include'
            }
        );

        if (!response.ok) {
            throw new Error('Не удалось получить информацию об обращении');
        }

        const data = await response.json();
        const appeal = data.appeal;
        const history = data.history || [];

        if (!appeal) {
            appealDetails.textContent = 'Обращение не найдено.';
            return;
        }

        const historyHtml = history.length
            ? history.map(item => `
                <div class="appeal-history-item">
                    <strong>${escapeHtml(item.status)}</strong>
                    <span>${formatDate(item.changedat)}</span>
                </div>
            `).join('')
            : '<p>История изменения статусов отсутствует.</p>';

        appealDetails.innerHTML = `
            <div class="appeal-details-card">

                <h3>Обращение № ${escapeHtml(appeal.regnumber)}</h3>

                <div class="appeal-details-grid">

                    <div>
                        <strong>Дата регистрации:</strong>
                        <span>${formatDate(appeal.regdt)}</span>
                    </div>

                    <div>
                        <strong>Родитель:</strong>
                        <span>${escapeHtml(appeal.parent_name || 'Не указан')}</span>
                    </div>

                    <div>
                        <strong>Категория:</strong>
                        <span>${escapeHtml(appeal.category || 'Не указана')}</span>
                    </div>

                    <div>
                        <strong>Тема:</strong>
                        <span>${escapeHtml(appeal.topic || 'Не указана')}</span>
                    </div>

                    <div>
                        <strong>Приоритет:</strong>
                        <span>${escapeHtml(appeal.priority || 'Не указан')}</span>
                    </div>

                    <div>
                        <strong>Ответственный сотрудник:</strong>
                        <span>${escapeHtml(appeal.employee_name || 'Не назначен')}</span>
                    </div>

                    <div>
                        <strong>Текущий статус:</strong>
                        <span>${escapeHtml(appeal.status || 'Не указан')}</span>
                    </div>

                </div>

                <h3>Текст обращения</h3>

                <div class="appeal-full-text">
                    ${escapeHtml(appeal.apptxt || 'Текст обращения отсутствует.')}
                </div>

                <h3>История обработки</h3>

                <div class="appeal-history">
                    ${historyHtml}
                </div>

            </div>
        `;

    } catch (error) {
        console.error('Ошибка загрузки обращения:', error);
        appealDetails.textContent = 'Не удалось загрузить подробности обращения.';
    }
}

// Возврат к списку обращений
closeDetailsButton.addEventListener('click', () => {
    window.location.href = '/pages/manager.html';
});

// Запуск
checkUser();
