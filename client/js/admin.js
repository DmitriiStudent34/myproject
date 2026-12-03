
document.addEventListener('DOMContentLoaded', () => {

    const API = '/api/admin';

    let users = [];
    let roles = [];
    let positions = [];

    const $ = (id) => document.getElementById(id);

    const usersTableBody = $('usersTableBody');
    const usersMessage = $('usersMessage');
    const createUserMessage = $('createUserMessage');
    const editUserMessage = $('editUserMessage');

    const editDialog = $('editUserDialog');

    // --------------------------------------------------
    // Вспомогательные функции
    // --------------------------------------------------

    function escapeHtml(value) {
        return String(value ?? '').replace(/[&<>"']/g, char => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        })[char]);
    }

    function showMessage(element, message, type = 'error') {
        element.textContent = message;
        element.className = `admin-message ${type}`;
    }

    function clearMessage(element) {
        element.textContent = '';
        element.className = 'admin-message';
    }

    function formatDate(value) {
        if (!value) return '—';

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) return '—';

        return date.toLocaleDateString('ru-RU');
    }

    function formatFullName(user) {
        const parts = [
            user.last_name,
            user.first_name,
            user.middle_name
        ].filter(value => value && String(value).trim());

        return parts.length
            ? parts.join(' ')
            : (user.full_name || '—');
    }

    async function apiRequest(url, options = {}) {
        const response = await fetch(url, {
            credentials: 'include',
            ...options,
            headers: {
                ...(options.headers || {}),
                ...(options.body ? { 'Content-Type': 'application/json' } : {})
            }
        });

        const data = await response.json().catch(() => ({}));

        if (response.status === 401 || response.status === 403) {
            throw new Error(
                data.message || 'Недостаточно прав для выполнения операции'
            );
        }

        if (!response.ok) {
            throw new Error(
                data.message || 'Произошла ошибка при обращении к серверу'
            );
        }

        return data;
    }

    function getRoleById(roleId) {
        return roles.find(role => Number(role.id) === Number(roleId));
    }

    function getRoleCode(roleId) {
        return getRoleById(roleId)?.cod || '';
    }

    function isParentRole(roleId) {
        return getRoleCode(roleId) === 'PARENT';
    }

    // --------------------------------------------------
    // Проверка авторизации
    // --------------------------------------------------

    async function checkAdminAccess() {
        try {
            await apiRequest('/api/auth/me');
        } catch (error) {
            window.location.href = '/index.html';
            return false;
        }

        return true;
    }

    // --------------------------------------------------
    // Загрузка справочников
    // --------------------------------------------------

    async function loadReferenceData() {
        const [rolesData, positionsData] = await Promise.all([
            apiRequest(`${API}/roles`),
            apiRequest(`${API}/positions`)
        ]);

        roles = rolesData.roles || [];
        positions = positionsData.positions || [];

        fillRoleSelect($('newRole'), true);
        fillRoleSelect($('editRole'), false);
        fillRoleSelect($('filterRole'), true);

        fillPositionSelect($('newPosition'));
        fillPositionSelect($('editPosition'));
    }

    function fillRoleSelect(select, includeEmpty) {
        if (select.id === 'newRole') {
            select.innerHTML = '<option value="">Выберите роль</option>';
        } else if (select.id === 'filterRole') {
            select.innerHTML = '<option value="">Все роли</option>';
        } else {
            select.innerHTML = '';
        }

        roles.forEach(role => {
            const option = document.createElement('option');
            option.value = role.id;
            option.textContent = role.title;
            select.appendChild(option);
        });
    }

    function fillPositionSelect(select) {
        select.innerHTML = '<option value="">Выберите должность</option>';

        positions.forEach(position => {
            const option = document.createElement('option');
            option.value = position.id;
            option.textContent = position.title;
            select.appendChild(option);
        });
    }

    // --------------------------------------------------
    // Отображение полей в зависимости от роли
    // --------------------------------------------------

    function updateProfileFields(roleId, prefix) {
        const parent = isParentRole(roleId);

        const phoneField = $(`${prefix}PhoneField`);
        const positionField = $(`${prefix}PositionField`);

        const phoneInput = $(`${prefix}Phone`);
        const positionInput = $(`${prefix}Position`);

        phoneField.style.display = '';
        positionField.style.display = parent ? 'none' : '';

        if (parent) {
            phoneField.querySelector('label').textContent =
                'Контактный телефон *';

            phoneInput.required = true;
            positionInput.required = false;
        } else {
            phoneField.querySelector('label').textContent =
                'Рабочий телефон';

            phoneInput.required = false;
            positionInput.required = true;
        }
    }

    $('newRole').addEventListener('change', () => {
        updateProfileFields($('newRole').value, 'new');
    });

    $('editRole').addEventListener('change', () => {
        updateProfileFields($('editRole').value, 'edit');
    });

    // --------------------------------------------------
    // Переключение вкладок
    // --------------------------------------------------

    const tabButtons = document.querySelectorAll('.admin-tabs .admin-tab');

    function showTab(tabName) {
        tabButtons.forEach(button => {
            button.classList.toggle(
                'active',
                button.dataset.tab === tabName
            );
        });

        $('usersSection').classList.toggle(
            'active',
            tabName === 'users'
        );

        $('createSection').classList.toggle(
            'active',
            tabName === 'create'
        );
    }

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            showTab(button.dataset.tab);
        });
    });

    // --------------------------------------------------
    // Загрузка пользователей
    // --------------------------------------------------

    async function loadUsers() {
        usersTableBody.innerHTML = `
            <tr>
                <td colspan="6" class="admin-table-message">
                    Загрузка пользователей...
                </td>
            </tr>
        `;

        clearMessage(usersMessage);

        try {
            const data = await apiRequest(`${API}/users`);

            users = data.users || [];

            renderUsers();

        } catch (error) {
            usersTableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="admin-table-message">
                        ${escapeHtml(error.message)}
                    </td>
                </tr>
            `;
        }
    }

    // --------------------------------------------------
    // Отображение таблицы пользователей
    // --------------------------------------------------

    function renderUsers() {
        const searchValue = $('searchUsers').value
            .trim()
            .toLowerCase();

        const roleValue = $('filterRole').value;

        const filteredUsers = users.filter(user => {
            const fullName = formatFullName(user).toLowerCase();
            const login = String(user.login || '').toLowerCase();

            const matchesSearch =
                !searchValue ||
                fullName.includes(searchValue) ||
                login.includes(searchValue);

            const matchesRole =
                !roleValue ||
                String(user.roleid) === String(roleValue);

            return matchesSearch && matchesRole;
        });

        $('usersSummary').textContent =
            `Всего пользователей: ${users.length}. Отображено: ${filteredUsers.length}.`;

        if (!filteredUsers.length) {
            usersTableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="admin-table-message">
                        Пользователи не найдены
                    </td>
                </tr>
            `;
            return;
        }

        usersTableBody.innerHTML = filteredUsers.map(user => {
            const fullName = formatFullName(user);
            const roleName = user.role_title || 'Не назначена';

            return `
                <tr>
                    <td class="admin-login-cell">
                        ${escapeHtml(user.login)}
                    </td>

                    <td>${escapeHtml(fullName)}</td>

                    <td>
                        <span class="admin-role">
                            ${escapeHtml(roleName)}
                        </span>
                    </td>

                    <td>${escapeHtml(user.phone || '—')}</td>

                    <td>${escapeHtml(user.position || '—')}</td>

                    <td class="admin-actions">
                        <button
                            type="button"
                            class="admin-edit-btn"
                            data-action="edit"
                            data-id="${Number(user.id)}"
                        >
                            Изменить
                        </button>

                        <button
                            type="button"
                            class="admin-delete-btn"
                            data-action="delete"
                            data-id="${Number(user.id)}"
                        >
                            Удалить
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    $('searchUsers').addEventListener('input', renderUsers);
    $('filterRole').addEventListener('change', renderUsers);
    $('refreshUsersBtn').addEventListener('click', loadUsers);

    // --------------------------------------------------
    // Создание пользователя
    // --------------------------------------------------

    $('createUserForm').addEventListener('submit', async (event) => {
        event.preventDefault();

        clearMessage(createUserMessage);

        const roleId = $('newRole').value;

        const userData = {
            login: $('newLogin').value.trim(),
            password: $('newPassword').value,
            roleId: Number(roleId),

            lastName: $('newLastName').value.trim(),
            firstName: $('newFirstName').value.trim(),
            middleName: $('newMiddleName').value.trim(),

            birthDate: $('newBirthDate').value || null,
            phone: $('newPhone').value.trim(),
            positionId: $('newPosition').value
                ? Number($('newPosition').value)
                : null
        };

        if (!roleId) {
            showMessage(createUserMessage, 'Выберите роль пользователя');
            return;
        }

        if (userData.password.length < 6) {
            showMessage(
                createUserMessage,
                'Пароль должен содержать не менее 6 символов'
            );
            return;
        }

        const button = $('createUserBtn');
        button.disabled = true;
        button.textContent = 'Создание...';

        try {
            const data = await apiRequest(`${API}/users`, {
                method: 'POST',
                body: JSON.stringify(userData)
            });

            showMessage(
                createUserMessage,
                data.message || 'Пользователь создан',
                'success'
            );

            $('createUserForm').reset();
            updateProfileFields('', 'new');

            await loadUsers();

        } catch (error) {
            showMessage(createUserMessage, error.message);
        } finally {
            button.disabled = false;
            button.textContent = 'Создать пользователя';
        }
    });

    $('resetCreateFormBtn').addEventListener('click', () => {
        clearMessage(createUserMessage);

        setTimeout(() => {
            updateProfileFields($('newRole').value, 'new');
        }, 0);
    });

    // --------------------------------------------------
    // Открытие окна редактирования
    // --------------------------------------------------

    function openEditDialog(user) {
        clearMessage(editUserMessage);

        $('editUserId').value = user.id;

        $('editLastName').value = user.last_name || '';
        $('editFirstName').value = user.first_name || '';
        $('editMiddleName').value = user.middle_name || '';

        $('editBirthDate').value = user.birthdt
            ? String(user.birthdt).slice(0, 10)
            : '';

        $('editLogin').value = user.login || '';
        $('editPassword').value = '';

        $('editPhone').value = user.phone || '';
        $('editPosition').value = user.positionid || '';

        const parent = isParentRole(user.roleid);

        // Для родителя разрешаем только роль PARENT.
        // Для сотрудника — EMPLOYEE, MANAGER или ADMIN.
        const allowedRoles = roles.filter(role =>
            parent
                ? role.cod === 'PARENT'
                : role.cod !== 'PARENT'
        );

        $('editRole').innerHTML = '';

        allowedRoles.forEach(role => {
            const option = document.createElement('option');
            option.value = role.id;
            option.textContent = role.title;
            $('editRole').appendChild(option);
        });

        $('editRole').value = user.roleid;

        updateProfileFields(user.roleid, 'edit');

        editDialog.showModal();
    }

    function closeEditDialog() {
        editDialog.close();
        $('editUserForm').reset();
        clearMessage(editUserMessage);
    }

    $('closeEditBtn').addEventListener('click', closeEditDialog);
    $('cancelEditBtn').addEventListener('click', closeEditDialog);

    editDialog.addEventListener('click', event => {
        if (event.target === editDialog) {
            closeEditDialog();
        }
    });

    // --------------------------------------------------
    // Обработка кнопок таблицы
    // --------------------------------------------------

    usersTableBody.addEventListener('click', async event => {
        const button = event.target.closest('button[data-action]');

        if (!button) return;

        const userId = Number(button.dataset.id);

        const user = users.find(item => Number(item.id) === userId);

        if (!user) return;

        if (button.dataset.action === 'edit') {
            openEditDialog(user);
        }

        if (button.dataset.action === 'delete') {
            await deleteUser(user);
        }
    });

    // --------------------------------------------------
    // Сохранение изменений
    // --------------------------------------------------

    $('editUserForm').addEventListener('submit', async event => {
        event.preventDefault();

        clearMessage(editUserMessage);

        const userId = $('editUserId').value;

        const userData = {
            login: $('editLogin').value.trim(),
            password: $('editPassword').value,
            roleId: Number($('editRole').value),

            lastName: $('editLastName').value.trim(),
            firstName: $('editFirstName').value.trim(),
            middleName: $('editMiddleName').value.trim(),

            birthDate: $('editBirthDate').value || null,
            phone: $('editPhone').value.trim(),
            positionId: $('editPosition').value
                ? Number($('editPosition').value)
                : null
        };

        const button = $('saveEditBtn');
        button.disabled = true;
        button.textContent = 'Сохранение...';

        try {
            const data = await apiRequest(`${API}/users/${userId}`, {
                method: 'PUT',
                body: JSON.stringify(userData)
            });

            closeEditDialog();

            showMessage(
                usersMessage,
                data.message || 'Данные пользователя обновлены',
                'success'
            );

            await loadUsers();

        } catch (error) {
            showMessage(editUserMessage, error.message);
        } finally {
            button.disabled = false;
            button.textContent = 'Сохранить изменения';
        }
    });

    // --------------------------------------------------
    // Удаление пользователя
    // --------------------------------------------------

    async function deleteUser(user) {
        const fullName = formatFullName(user);

        const confirmed = confirm(
            `Вы действительно хотите удалить учётную запись?\n\n` +
            `Логин: ${user.login}\n` +
            `ФИО: ${fullName}\n` +
            `Роль: ${user.role_title}\n\n` +
            `Операцию нельзя будет отменить.`
        );

        if (!confirmed) return;

        clearMessage(usersMessage);

        try {
            const data = await apiRequest(`${API}/users/${user.id}`, {
                method: 'DELETE'
            });

            showMessage(
                usersMessage,
                data.message || 'Учётная запись удалена',
                'success'
            );

            await loadUsers();

        } catch (error) {
            showMessage(usersMessage, error.message);
        }
    }

    // --------------------------------------------------
    // Выход из системы
    // --------------------------------------------------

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

    // --------------------------------------------------
    // Запуск кабинета
    // --------------------------------------------------

    async function init() {
        const hasAccess = await checkAdminAccess();

        if (!hasAccess) return;

        try {
            await loadReferenceData();
            await loadUsers();

            updateProfileFields('', 'new');

        } catch (error) {
            showMessage(
                usersMessage,
                `Ошибка инициализации кабинета: ${error.message}`
            );
        }
    }

    init();

});
