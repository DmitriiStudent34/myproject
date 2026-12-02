
const express = require('express');
const pool = require('../config/db');
const { checkRole } = require('../middleware/auth');

const router = express.Router();

router.use(checkRole('EMPLOYEE'));

// Получение ID сотрудника по ID учётной записи
async function getEmployeeId(accountId) {
    const result = await pool.query(
        'SELECT id FROM employees WHERE accountid = $1',
        [accountId]
    );

    return result.rows.length ? result.rows[0].id : null;
}

// Проверка, что обращение назначено текущему сотруднику
async function getAssignedAppeal(appealId, employeeId) {
    const result = await pool.query(
        `SELECT id
         FROM appeals
         WHERE id = $1 AND employeeid = $2`,
        [appealId, employeeId]
    );

    return result.rows.length > 0;
}

// Последний статус обращения
const latestStatusSql = `
    SELECT sa.title
    FROM historyapp h
    INNER JOIN statusesapp sa ON sa.id = h.statusid
    WHERE h.appealid = a.id
    ORDER BY h.changedat DESC, h.id DESC
    LIMIT 1
`;

// Профиль сотрудника
router.get('/profile', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                e.id,
                e.lstnm,
                e.frstnm,
                e.mddlnm,
                e.birthdt,
                e.wrkphone,
                p.title AS position
             FROM employees e
             LEFT JOIN positions p ON p.id = e.positionid
             WHERE e.accountid = $1`,
            [req.session.user.id]
        );

        if (!result.rows.length) {
            return res.status(404).json({
                message: 'Данные сотрудника не найдены'
            });
        }

        const employee = result.rows[0];

        res.json({
            employee: {
                id: employee.id,
                fullName: [
                    employee.lstnm,
                    employee.frstnm,
                    employee.mddlnm
                ].filter(Boolean).join(' '),
                birthDate: employee.birthdt,
                phone: employee.wrkphone,
                position: employee.position
            }
        });
    } catch (error) {
        console.error('Ошибка получения профиля сотрудника:', error);
        res.status(500).json({
            message: 'Не удалось получить данные сотрудника'
        });
    }
});

// Сводная статистика сотрудника
router.get('/dashboard', async (req, res) => {
    try {
        const employeeId = await getEmployeeId(req.session.user.id);

        if (!employeeId) {
            return res.status(404).json({
                message: 'Профиль сотрудника не найден'
            });
        }

        const result = await pool.query(
            `SELECT
                COUNT(*)::int AS total,
                COUNT(*) FILTER (
                    WHERE current_status = 'Новое'
                       OR current_status = 'Зарегистрировано'
                )::int AS new_count,
                COUNT(*) FILTER (
                    WHERE current_status = 'В работе'
                )::int AS in_progress,
                COUNT(*) FILTER (
                    WHERE current_status = 'Ожидает уточнения'
                )::int AS waiting,
                COUNT(*) FILTER (
                    WHERE current_status = 'Рассмотрено'
                       OR current_status = 'Закрыто'
                )::int AS completed
             FROM (
                SELECT
                    a.id,
                    COALESCE(
                        (${latestStatusSql}),
                        'Не указан'
                    ) AS current_status
                FROM appeals a
                WHERE a.employeeid = $1
             ) appeal_status`,
            [employeeId]
        );

        const recent = await pool.query(
            `SELECT
                a.id,
                a.regnumber,
                a.regdt,
                c.title AS category,
                t.title AS topic,
                COALESCE(
                    (${latestStatusSql}),
                    'Не указан'
                ) AS status
             FROM appeals a
             LEFT JOIN categories c ON c.id = a.categoryid
             LEFT JOIN topics t ON t.id = a.topicid
             WHERE a.employeeid = $1
             ORDER BY a.regdt DESC, a.id DESC
             LIMIT 5`,
            [employeeId]
        );

        res.json({
            statistics: result.rows[0],
            recent: recent.rows
        });
    } catch (error) {
        console.error('Ошибка получения статистики сотрудника:', error);
        res.status(500).json({
            message: 'Не удалось загрузить статистику'
        });
    }
});

// Список только назначенных сотруднику обращений
router.get('/appeals', async (req, res) => {
    try {
        const employeeId = await getEmployeeId(req.session.user.id);

        if (!employeeId) {
            return res.status(404).json({
                message: 'Профиль сотрудника не найден'
            });
        }

        const { search, status, category } = req.query;

        const conditions = ['a.employeeid = $1'];
        const params = [employeeId];

        if (search && String(search).trim()) {
            params.push(`%${String(search).trim()}%`);
            const index = params.length;

            conditions.push(`(
                COALESCE(a.regnumber::text, '') ILIKE $${index}
                OR COALESCE(p.lstnm, '') ILIKE $${index}
                OR COALESCE(p.frstnm, '') ILIKE $${index}
                OR COALESCE(p.mddlnm, '') ILIKE $${index}
                OR COALESCE(a.apptxt, '') ILIKE $${index}
                OR COALESCE(t.title, '') ILIKE $${index}
            )`);
        }

        if (status && status !== 'all') {
            params.push(status);
            conditions.push(
                `COALESCE((${latestStatusSql}), 'Не указан') = $${params.length}`
            );
        }

        if (category && category !== 'all') {
            params.push(category);
            conditions.push(`c.title = $${params.length}`);
        }

        const result = await pool.query(
            `SELECT
                a.id,
                a.regnumber,
                a.regdt,
                a.apptxt,
                CONCAT_WS(' ', p.lstnm, p.frstnm, p.mddlnm) AS parent_name,
                p.phone AS parent_phone,
                c.title AS category,
                t.title AS topic,
                pr.title AS priority,
                COALESCE(
                    (${latestStatusSql}),
                    'Не указан'
                ) AS status
             FROM appeals a
             INNER JOIN parents p ON p.id = a.parentid
             LEFT JOIN categories c ON c.id = a.categoryid
             LEFT JOIN topics t ON t.id = a.topicid
             LEFT JOIN priorities pr ON pr.id = a.priorityid
             WHERE ${conditions.join(' AND ')}
             ORDER BY a.regdt DESC, a.id DESC`,
            params
        );

        res.json({
            appeals: result.rows
        });
    } catch (error) {
        console.error('Ошибка получения обращений сотрудника:', error);
        res.status(500).json({
            message: 'Не удалось получить список обращений'
        });
    }
});

// Подробная информация об одном назначенном обращении
router.get('/appeals/:id', async (req, res) => {
    try {
        const appealId = Number(req.params.id);
        const employeeId = await getEmployeeId(req.session.user.id);

        if (!Number.isInteger(appealId) || appealId <= 0) {
            return res.status(400).json({
                message: 'Некорректный номер обращения'
            });
        }

        if (!employeeId) {
            return res.status(404).json({
                message: 'Профиль сотрудника не найден'
            });
        }

        const result = await pool.query(
            `SELECT
                a.id,
                a.regnumber,
                a.regdt,
                a.apptxt,
                CONCAT_WS(' ', p.lstnm, p.frstnm, p.mddlnm) AS parent_name,
                p.phone AS parent_phone,
                p.birthdt AS parent_birthdt,
                c.title AS category,
                c.description AS category_description,
                t.title AS topic,
                pr.title AS priority,
                COALESCE(
                    (${latestStatusSql}),
                    'Не указан'
                ) AS status
             FROM appeals a
             INNER JOIN parents p ON p.id = a.parentid
             LEFT JOIN categories c ON c.id = a.categoryid
             LEFT JOIN topics t ON t.id = a.topicid
             LEFT JOIN priorities pr ON pr.id = a.priorityid
             WHERE a.id = $1 AND a.employeeid = $2`,
            [appealId, employeeId]
        );

        if (!result.rows.length) {
            return res.status(404).json({
                message: 'Обращение не найдено или не назначено вам'
            });
        }

        res.json({
            appeal: result.rows[0]
        });
    } catch (error) {
        console.error('Ошибка получения обращения:', error);
        res.status(500).json({
            message: 'Не удалось получить обращение'
        });
    }
});

// История изменения статусов
router.get('/appeals/:id/history', async (req, res) => {
    try {
        const appealId = Number(req.params.id);
        const employeeId = await getEmployeeId(req.session.user.id);

        if (!Number.isInteger(appealId) || appealId <= 0) {
            return res.status(400).json({
                message: 'Некорректный номер обращения'
            });
        }

        if (!employeeId ||
            !(await getAssignedAppeal(appealId, employeeId))) {
            return res.status(404).json({
                message: 'Обращение не найдено или не назначено вам'
            });
        }

        const result = await pool.query(
            `SELECT
                h.id,
                h.changedat,
                sa.title AS status
             FROM historyapp h
             INNER JOIN statusesapp sa ON sa.id = h.statusid
             WHERE h.appealid = $1
             ORDER BY h.changedat DESC, h.id DESC`,
            [appealId]
        );

        res.json({
            history: result.rows
        });
    } catch (error) {
        console.error('Ошибка получения истории обращения:', error);
        res.status(500).json({
            message: 'Не удалось получить историю обращения'
        });
    }
});

// Список ответов сотрудника по обращению
router.get('/appeals/:id/messages', async (req, res) => {
    try {
        const appealId = Number(req.params.id);
        const employeeId = await getEmployeeId(req.session.user.id);

        if (!Number.isInteger(appealId) || appealId <= 0) {
            return res.status(400).json({
                message: 'Некорректный номер обращения'
            });
        }

        if (!employeeId ||
            !(await getAssignedAppeal(appealId, employeeId))) {
            return res.status(404).json({
                message: 'Обращение не найдено или не назначено вам'
            });
        }

        const result = await pool.query(
            `SELECT
                m.id,
                m.sentat,
                m.mtxt,
                CONCAT_WS(' ', e.lstnm, e.frstnm, e.mddlnm) AS employee_name
             FROM messagesapp m
             INNER JOIN employees e ON e.id = m.employeeid
             WHERE m.appealid = $1
             ORDER BY m.sentat, m.id`,
            [appealId]
        );

        res.json({
            messages: result.rows
        });
    } catch (error) {
        console.error('Ошибка получения ответов:', error);
        res.status(500).json({
            message: 'Не удалось получить ответы'
        });
    }
});

// Отправка ответа родителю
router.post('/appeals/:id/messages', async (req, res) => {
    const client = await pool.connect();

    try {
        const appealId = Number(req.params.id);
        const accountId = req.session.user.id;
        const { message } = req.body;

        if (!Number.isInteger(appealId) || appealId <= 0) {
            return res.status(400).json({
                message: 'Некорректный номер обращения'
            });
        }

        if (typeof message !== 'string' || !message.trim()) {
            return res.status(400).json({
                message: 'Введите текст ответа'
            });
        }

        if (message.trim().length > 5000) {
            return res.status(400).json({
                message: 'Ответ не должен превышать 5000 символов'
            });
        }

        const employeeResult = await client.query(
            'SELECT id FROM employees WHERE accountid = $1',
            [accountId]
        );

        if (!employeeResult.rows.length) {
            return res.status(404).json({
                message: 'Профиль сотрудника не найден'
            });
        }

        const employeeId = employeeResult.rows[0].id;

        const appealResult = await client.query(
            `SELECT id FROM appeals
             WHERE id = $1 AND employeeid = $2`,
            [appealId, employeeId]
        );

        if (!appealResult.rows.length) {
            return res.status(404).json({
                message: 'Обращение не найдено или не назначено вам'
            });
        }

        const result = await client.query(
            `INSERT INTO messagesapp
                (appealid, sentat, mtxt, employeeid)
             VALUES ($1, NOW(), $2, $3)
             RETURNING id, appealid, sentat, mtxt`,
            [appealId, message.trim(), employeeId]
        );

        res.status(201).json({
            message: 'Ответ успешно отправлен',
            data: result.rows[0]
        });
    } catch (error) {
        console.error('Ошибка отправки ответа:', error);
        res.status(500).json({
            message: 'Не удалось отправить ответ'
        });
    } finally {
        client.release();
    }
});

// Изменение статуса обращения с записью в historyapp
router.patch('/appeals/:id/status', async (req, res) => {
    const client = await pool.connect();

    try {
        const appealId = Number(req.params.id);
        const statusId = Number(req.body.statusId);
        const employeeId = await getEmployeeId(req.session.user.id);

        if (!Number.isInteger(appealId) || appealId <= 0) {
            return res.status(400).json({
                message: 'Некорректный номер обращения'
            });
        }

        if (!Number.isInteger(statusId) || statusId <= 0) {
            return res.status(400).json({
                message: 'Выберите корректный статус'
            });
        }

        if (!employeeId) {
            return res.status(404).json({
                message: 'Профиль сотрудника не найден'
            });
        }

        const appealResult = await client.query(
            `SELECT id FROM appeals
             WHERE id = $1 AND employeeid = $2`,
            [appealId, employeeId]
        );

        if (!appealResult.rows.length) {
            return res.status(404).json({
                message: 'Обращение не найдено или не назначено вам'
            });
        }

        const statusResult = await client.query(
            'SELECT id, title FROM statusesapp WHERE id = $1',
            [statusId]
        );

        if (!statusResult.rows.length) {
            return res.status(400).json({
                message: 'Указанный статус не существует'
            });
        }

        await client.query('BEGIN');

        await client.query(
            `INSERT INTO historyapp (appealid, statusid, changedat)
             VALUES ($1, $2, NOW())`,
            [appealId, statusId]
        );

        await client.query('COMMIT');

        res.json({
            message: 'Статус обращения изменён',
            status: statusResult.rows[0]
        });
    } catch (error) {
        await client.query('ROLLBACK').catch(() => {});
        console.error('Ошибка изменения статуса:', error);
        res.status(500).json({
            message: 'Не удалось изменить статус обращения'
        });
    } finally {
        client.release();
    }
});

module.exports = router;
