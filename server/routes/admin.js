
const express = require('express');
const bcrypt = require('bcryptjs');

const pool = require('../config/db');
const { checkRole } = require('../middleware/auth');

const router = express.Router();

router.use(checkRole('ADMIN'));

// Получение списка пользователей
router.get('/users', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                l.id,
                l.login,
                l.roleid,
                r.cod AS role_code,
                r.title AS role_title,

                COALESCE(e.lstnm, p.lstnm) AS last_name,
                COALESCE(e.frstnm, p.frstnm) AS first_name,
                COALESCE(e.mddlnm, p.mddlnm) AS middle_name,

                COALESCE(
                    CONCAT_WS(' ', e.lstnm, e.frstnm, e.mddlnm),
                    CONCAT_WS(' ', p.lstnm, p.frstnm, p.mddlnm)
                ) AS full_name,

                COALESCE(e.birthdt, p.birthdt) AS birthdt,
                COALESCE(e.wrkphone, p.phone) AS phone,

                e.positionid,
                pos.title AS position

            FROM login l
            JOIN roles r ON r.id = l.roleid
            LEFT JOIN employees e ON e.accountid = l.id
            LEFT JOIN parents p ON p.accountid = l.id
            LEFT JOIN positions pos ON pos.id = e.positionid

            ORDER BY r.id, full_name, l.login
        `);

        res.json({ users: result.rows });

    } catch (error) {
        console.error('Ошибка загрузки пользователей:', error);
        res.status(500).json({
            message: 'Не удалось загрузить список пользователей'
        });
    }
});

// Получение списка ролей
router.get('/roles', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT id, cod, title
            FROM roles
            ORDER BY id
        `);

        res.json({ roles: result.rows });

    } catch (error) {
        console.error('Ошибка загрузки ролей:', error);
        res.status(500).json({ message: 'Не удалось загрузить роли' });
    }
});

// Получение списка должностей
router.get('/positions', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT id, title
            FROM positions
            ORDER BY title
        `);

        res.json({ positions: result.rows });

    } catch (error) {
        console.error('Ошибка загрузки должностей:', error);
        res.status(500).json({
            message: 'Не удалось загрузить должности'
        });
    }
});

// Создание учётной записи
router.post('/users', async (req, res) => {
    const {
        login,
        password,
        roleId,
        lastName,
        firstName,
        middleName,
        birthDate,
        phone,
        positionId
    } = req.body;

    const cleanLogin = String(login || '').trim();
    const cleanLastName = String(lastName || '').trim();
    const cleanFirstName = String(firstName || '').trim();

    if (!cleanLogin || !password || !roleId ||
        !cleanLastName || !cleanFirstName) {
        return res.status(400).json({
            message: 'Заполните обязательные поля'
        });
    }

    if (String(password).length < 6) {
        return res.status(400).json({
            message: 'Пароль должен содержать не менее 6 символов'
        });
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const roleResult = await client.query(
            'SELECT id, cod FROM roles WHERE id = $1',
            [roleId]
        );

        if (!roleResult.rows.length) {
            await client.query('ROLLBACK');
            return res.status(400).json({
                message: 'Указана неизвестная роль'
            });
        }

        const roleCode = roleResult.rows[0].cod;

        if (!['PARENT', 'EMPLOYEE', 'MANAGER', 'ADMIN'].includes(roleCode)) {
            await client.query('ROLLBACK');
            return res.status(400).json({
                message: 'Недопустимая роль'
            });
        }

        if (roleCode === 'PARENT' && !phone) {
            await client.query('ROLLBACK');
            return res.status(400).json({
                message: 'Для родителя необходимо указать телефон'
            });
        }

        if (roleCode !== 'PARENT' && !positionId) {
            await client.query('ROLLBACK');
            return res.status(400).json({
                message: 'Для сотрудника необходимо выбрать должность'
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const accountResult = await client.query(`
            INSERT INTO login (login, pass, roleid)
            VALUES ($1, $2, $3)
            RETURNING id
        `, [cleanLogin, passwordHash, roleId]);

        const accountId = accountResult.rows[0].id;

        if (roleCode === 'PARENT') {
            await client.query(`
                INSERT INTO parents
                    (lstnm, frstnm, mddlnm, birthdt, phone, accountid)
                VALUES ($1, $2, $3, $4, $5, $6)
            `, [
                cleanLastName,
                cleanFirstName,
                middleName || null,
                birthDate || null,
                String(phone).trim(),
                accountId
            ]);
        } else {
            await client.query(`
                INSERT INTO employees
                    (lstnm, frstnm, mddlnm, birthdt, wrkphone, accountid, positionid)
                VALUES ($1, $2, $3, $4, $5, $6, $7)
            `, [
                cleanLastName,
                cleanFirstName,
                middleName || null,
                birthDate || null,
                phone ? String(phone).trim() : null,
                accountId,
                positionId
            ]);
        }

        await client.query('COMMIT');

        res.status(201).json({
            success: true,
            message: 'Учётная запись успешно создана'
        });

    } catch (error) {
        await client.query('ROLLBACK');

        console.error('Ошибка создания пользователя:', error);

        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Такой логин уже существует'
            });
        }

        res.status(500).json({
            message: 'Не удалось создать учётную запись'
        });

    } finally {
        client.release();
    }
});

// Редактирование учётной записи
router.put('/users/:id', async (req, res) => {
    const accountId = Number(req.params.id);

    const {
        login,
        password,
        roleId,
        lastName,
        firstName,
        middleName,
        birthDate,
        phone,
        positionId
    } = req.body;

    if (!Number.isInteger(accountId) || accountId <= 0) {
        return res.status(400).json({
            message: 'Некорректный идентификатор'
        });
    }

    const cleanLogin = String(login || '').trim();
    const cleanLastName = String(lastName || '').trim();
    const cleanFirstName = String(firstName || '').trim();

    if (!cleanLogin || !roleId || !cleanLastName || !cleanFirstName) {
        return res.status(400).json({
            message: 'Заполните обязательные поля'
        });
    }

    if (password && String(password).length < 6) {
        return res.status(400).json({
            message: 'Новый пароль должен содержать не менее 6 символов'
        });
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const currentResult = await client.query(`
            SELECT l.id, l.roleid, r.cod AS role_code
            FROM login l
            JOIN roles r ON r.id = l.roleid
            WHERE l.id = $1
            FOR UPDATE
        `, [accountId]);

        if (!currentResult.rows.length) {
            await client.query('ROLLBACK');
            return res.status(404).json({
                message: 'Пользователь не найден'
            });
        }

        const newRoleResult = await client.query(
            'SELECT id, cod FROM roles WHERE id = $1',
            [roleId]
        );

        if (!newRoleResult.rows.length) {
            await client.query('ROLLBACK');
            return res.status(400).json({
                message: 'Неизвестная роль'
            });
        }

        const oldRoleCode = currentResult.rows[0].role_code;
        const newRoleCode = newRoleResult.rows[0].cod;

        // Не допускаем автоматического преобразования
        // профиля родителя в профиль сотрудника и наоборот.
        if ((oldRoleCode === 'PARENT') !== (newRoleCode === 'PARENT')) {
            await client.query('ROLLBACK');
            return res.status(400).json({
                message: 'Нельзя изменить тип профиля «Родитель» на профиль сотрудника или наоборот'
            });
        }

        if (!['PARENT', 'EMPLOYEE', 'MANAGER', 'ADMIN'].includes(newRoleCode)) {
            await client.query('ROLLBACK');
            return res.status(400).json({
                message: 'Недопустимая роль'
            });
        }

        if (newRoleCode === 'PARENT' && !phone) {
            await client.query('ROLLBACK');
            return res.status(400).json({
                message: 'Для родителя необходимо указать телефон'
            });
        }

        if (newRoleCode !== 'PARENT' && !positionId) {
            await client.query('ROLLBACK');
            return res.status(400).json({
                message: 'Для сотрудника необходимо выбрать должность'
            });
        }

        await client.query(`
            UPDATE login
            SET login = $1, roleid = $2
            WHERE id = $3
        `, [cleanLogin, roleId, accountId]);

        if (password) {
            const passwordHash = await bcrypt.hash(password, 12);

            await client.query(
                'UPDATE login SET pass = $1 WHERE id = $2',
                [passwordHash, accountId]
            );
        }

        if (newRoleCode === 'PARENT') {
            const profileResult = await client.query(`
                UPDATE parents
                SET lstnm = $1,
                    frstnm = $2,
                    mddlnm = $3,
                    birthdt = $4,
                    phone = $5
                WHERE accountid = $6
                RETURNING id
            `, [
                cleanLastName,
                cleanFirstName,
                middleName || null,
                birthDate || null,
                String(phone).trim(),
                accountId
            ]);

            if (!profileResult.rows.length) {
                throw new Error('Не найден профиль родителя');
            }

        } else {
            const profileResult = await client.query(`
                UPDATE employees
                SET lstnm = $1,
                    frstnm = $2,
                    mddlnm = $3,
                    birthdt = $4,
                    wrkphone = $5,
                    positionid = $6
                WHERE accountid = $7
                RETURNING id
            `, [
                cleanLastName,
                cleanFirstName,
                middleName || null,
                birthDate || null,
                phone ? String(phone).trim() : null,
                positionId,
                accountId
            ]);

            if (!profileResult.rows.length) {
                throw new Error('Не найден профиль сотрудника');
            }
        }

        await client.query('COMMIT');

        res.json({
            success: true,
            message: 'Данные пользователя обновлены'
        });

    } catch (error) {
        await client.query('ROLLBACK');

        console.error('Ошибка редактирования пользователя:', error);

        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Такой логин уже существует'
            });
        }

        res.status(500).json({
            message: error.message === 'Не найден профиль родителя' ||
                error.message === 'Не найден профиль сотрудника'
                ? error.message
                : 'Не удалось сохранить изменения'
        });

    } finally {
        client.release();
    }
});

// Удаление учётной записи
router.delete('/users/:id', async (req, res) => {
    const accountId = Number(req.params.id);

    if (!Number.isInteger(accountId) || accountId <= 0) {
        return res.status(400).json({
            message: 'Некорректный идентификатор'
        });
    }

    if (Number(req.session.user.id) === accountId) {
        return res.status(400).json({
            message: 'Нельзя удалить собственную учётную запись'
        });
    }

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const accountResult = await client.query(`
            SELECT l.id, r.cod AS role_code
            FROM login l
            JOIN roles r ON r.id = l.roleid
            WHERE l.id = $1
            FOR UPDATE
        `, [accountId]);

        if (!accountResult.rows.length) {
            await client.query('ROLLBACK');
            return res.status(404).json({
                message: 'Пользователь не найден'
            });
        }

        const roleCode = accountResult.rows[0].role_code;

        if (roleCode === 'PARENT') {
            const parentResult = await client.query(
                'SELECT id FROM parents WHERE accountid = $1',
                [accountId]
            );

            if (parentResult.rows.length) {
                const parentId = parentResult.rows[0].id;

                const linked = await client.query(`
                    SELECT
                        EXISTS(SELECT 1 FROM appeals WHERE parentid = $1) AS has_appeals,
                        EXISTS(SELECT 1 FROM stparents WHERE parentid = $1) AS has_students
                `, [parentId]);

                if (linked.rows[0].has_appeals || linked.rows[0].has_students) {
                    await client.query('ROLLBACK');
                    return res.status(409).json({
                        message: 'Нельзя удалить пользователя: с ним связаны обращения или обучающиеся'
                    });
                }

                await client.query(
                    'DELETE FROM parents WHERE accountid = $1',
                    [accountId]
                );
            }

        } else {
            const employeeResult = await client.query(
                'SELECT id FROM employees WHERE accountid = $1',
                [accountId]
            );

            if (employeeResult.rows.length) {
                const employeeId = employeeResult.rows[0].id;

                const linked = await client.query(`
                    SELECT
                        EXISTS(SELECT 1 FROM appeals WHERE employeeid = $1) AS has_appeals,
                        EXISTS(SELECT 1 FROM messagesapp WHERE employeeid = $1) AS has_messages
                `, [employeeId]);

                if (linked.rows[0].has_appeals || linked.rows[0].has_messages) {
                    await client.query('ROLLBACK');
                    return res.status(409).json({
                        message: 'Нельзя удалить пользователя: с ним связаны обращения или ответы'
                    });
                }

                await client.query(
                    'DELETE FROM employees WHERE accountid = $1',
                    [accountId]
                );
            }
        }

        await client.query(
            'DELETE FROM login WHERE id = $1',
            [accountId]
        );

        await client.query('COMMIT');

        res.json({
            success: true,
            message: 'Учётная запись удалена'
        });

    } catch (error) {
        await client.query('ROLLBACK');

        console.error('Ошибка удаления пользователя:', error);

        res.status(500).json({
            message: 'Не удалось удалить учётную запись'
        });

    } finally {
        client.release();
    }
});

module.exports = router;
