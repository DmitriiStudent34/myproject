
const express = require('express');
const pool = require('../config/db');
const { checkRole } = require('../middleware/auth');

const router = express.Router();

// Доступ только сотрудников
router.use(checkRole('EMPLOYEE'));

// Получение профиля сотрудника
router.get('/profile', async (req, res) => {
    try {
        const accountId = req.session.user.id;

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
            [accountId]
        );

        if (result.rows.length === 0) {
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

// Получение списка обращений
router.get('/appeals', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                a.id,
                a.regnumber,
                a.regdt,
                a.apptxt,
                p.lstnm || ' ' || p.frstnm || ' ' ||
                    COALESCE(p.mddlnm, '') AS parent_name,
                c.title AS category,
                t.title AS topic,
                pr.title AS priority,
                COALESCE(
                    (
                        SELECT sa.title
                        FROM historyapp h
                        INNER JOIN statusesapp sa ON sa.id = h.statusid
                        WHERE h.appealid = a.id
                        ORDER BY h.changedat DESC, h.id DESC
                        LIMIT 1
                    ),
                    'Не указан'
                ) AS status
             FROM appeals a
             INNER JOIN parents p ON p.id = a.parentid
             LEFT JOIN categories c ON c.id = a.categoryid
             LEFT JOIN topics t ON t.id = a.topicid
             LEFT JOIN priorities pr ON pr.id = a.priorityid
             ORDER BY a.regdt DESC, a.id DESC`
        );

        res.json({
            appeals: result.rows
        });

    } catch (error) {
        console.error('Ошибка получения обращений:', error);

        res.status(500).json({
            message: 'Не удалось получить список обращений'
        });
    }
});

// Получение сообщений по обращению
router.get('/appeals/:id/messages', async (req, res) => {
    try {
        const appealId = Number(req.params.id);

        if (!Number.isInteger(appealId) || appealId <= 0) {
            return res.status(400).json({
                message: 'Некорректный номер обращения'
            });
        }

        const appeal = await pool.query(
            'SELECT id FROM appeals WHERE id = $1',
            [appealId]
        );

        if (appeal.rows.length === 0) {
            return res.status(404).json({
                message: 'Обращение не найдено'
            });
        }

        const result = await pool.query(
            `SELECT
                m.id,
                m.sentat,
                m.mtxt,
                e.lstnm || ' ' || e.frstnm || ' ' ||
                    COALESCE(e.mddlnm, '') AS employee_name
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
        console.error('Ошибка получения сообщений:', error);

        res.status(500).json({
            message: 'Не удалось получить сообщения'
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

        if (employeeResult.rows.length === 0) {
            return res.status(404).json({
                message: 'Профиль сотрудника не найден'
            });
        }

        const appealResult = await client.query(
            'SELECT id FROM appeals WHERE id = $1',
            [appealId]
        );

        if (appealResult.rows.length === 0) {
            return res.status(404).json({
                message: 'Обращение не найдено'
            });
        }

        const employeeId = employeeResult.rows[0].id;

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

module.exports = router;
