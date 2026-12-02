
const express = require('express');
const pool = require('../config/db');
const { checkRole } = require('../middleware/auth');

const router = express.Router();

// Доступ только руководителю
router.use(checkRole('MANAGER'));

// Формирование ФИО в формате Фамилия И.О.
function formatName(lastName, firstName, middleName) {
    const firstInitial = firstName
        ? firstName.trim().charAt(0).toUpperCase() + '.'
        : '';

    const middleInitial = middleName
        ? middleName.trim().charAt(0).toUpperCase() + '.'
        : '';

    return [
        lastName,
        firstInitial + middleInitial
    ].filter(Boolean).join(' ');
}

// Получение профиля руководителя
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
                message: 'Данные руководителя не найдены'
            });
        }

        const employee = result.rows[0];

        res.json({
            manager: {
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
        console.error('Ошибка получения профиля руководителя:', error);

        res.status(500).json({
            message: 'Не удалось получить данные руководителя'
        });
    }
});

// Общая статистика обращений
router.get('/statistics', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                COUNT(*) AS total_appeals,

                COUNT(*) FILTER (
                    WHERE latest.status_title IN (
                        'Новое',
                        'Зарегистрировано'
                    )
                ) AS new_appeals,

                COUNT(*) FILTER (
                    WHERE latest.status_title IN (
                        'В работе',
                        'Ожидает уточнения'
                    )
                ) AS processing_appeals,

                COUNT(*) FILTER (
                    WHERE latest.status_title IN (
                        'Рассмотрено',
                        'Закрыто'
                    )
                ) AS completed_appeals,

                COUNT(*) FILTER (
                    WHERE latest.status_title IS NULL
                ) AS without_status

             FROM appeals a

             LEFT JOIN LATERAL (
                SELECT sa.title AS status_title
                FROM historyapp h
                INNER JOIN statusesapp sa
                    ON sa.id = h.statusid
                WHERE h.appealid = a.id
                ORDER BY h.changedat DESC, h.id DESC
                LIMIT 1
             ) latest ON TRUE`
        );

        res.json({
            statistics: result.rows[0]
        });

    } catch (error) {
        console.error('Ошибка получения статистики:', error);

        res.status(500).json({
            message: 'Не удалось получить статистику'
        });
    }
});

// Список обращений
router.get('/appeals', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                a.id,
                a.regnumber,
                a.regdt,
                a.apptxt,

                concat_ws(
                    ' ',
                    p.lstnm,
                    CASE
                        WHEN p.frstnm IS NOT NULL
                        THEN LEFT(BTRIM(p.frstnm), 1) || '.'
                    END,
                    CASE
                        WHEN p.mddlnm IS NOT NULL
                        THEN LEFT(BTRIM(p.mddlnm), 1) || '.'
                    END
                ) AS parent_name,

                c.title AS category,
                t.title AS topic,
                pr.title AS priority,

                concat_ws(
                    ' ',
                    e.lstnm,
                    CASE
                        WHEN e.frstnm IS NOT NULL
                        THEN LEFT(BTRIM(e.frstnm), 1) || '.'
                    END,
                    CASE
                        WHEN e.mddlnm IS NOT NULL
                        THEN LEFT(BTRIM(e.mddlnm), 1) || '.'
                    END
                ) AS employee_name,

                COALESCE(
                    (
                        SELECT sa.title
                        FROM historyapp h
                        INNER JOIN statusesapp sa
                            ON sa.id = h.statusid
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
             LEFT JOIN employees e ON e.id = a.employeeid

             ORDER BY a.regdt DESC, a.id DESC`
        );

        res.json({
            appeals: result.rows
        });

    } catch (error) {
        console.error('Ошибка получения обращений руководителем:', error);

        res.status(500).json({
            message: 'Не удалось получить список обращений'
        });
    }
});

// Подробная информация об одном обращении
router.get('/appeals/:id', async (req, res) => {
    try {
        const appealId = Number(req.params.id);

        if (!Number.isInteger(appealId) || appealId <= 0) {
            return res.status(400).json({
                message: 'Некорректный номер обращения'
            });
        }

        const result = await pool.query(
            `SELECT
                a.id,
                a.regnumber,
                a.regdt,
                a.apptxt,

                concat_ws(
                    ' ',
                    p.lstnm,
                    CASE
                        WHEN p.frstnm IS NOT NULL
                        THEN LEFT(BTRIM(p.frstnm), 1) || '.'
                    END,
                    CASE
                        WHEN p.mddlnm IS NOT NULL
                        THEN LEFT(BTRIM(p.mddlnm), 1) || '.'
                    END
                ) AS parent_name,

                c.title AS category,
                t.title AS topic,
                pr.title AS priority,

                concat_ws(
                    ' ',
                    e.lstnm,
                    CASE
                        WHEN e.frstnm IS NOT NULL
                        THEN LEFT(BTRIM(e.frstnm), 1) || '.'
                    END,
                    CASE
                        WHEN e.mddlnm IS NOT NULL
                        THEN LEFT(BTRIM(e.mddlnm), 1) || '.'
                    END
                ) AS employee_name,

                COALESCE(
                    (
                        SELECT sa.title
                        FROM historyapp h
                        INNER JOIN statusesapp sa
                            ON sa.id = h.statusid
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
             LEFT JOIN employees e ON e.id = a.employeeid

             WHERE a.id = $1`,
            [appealId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Обращение не найдено'
            });
        }

        // Получение истории изменения статусов
        const historyResult = await pool.query(
            `SELECT
                sa.title AS status,
                h.changedat
             FROM historyapp h
             INNER JOIN statusesapp sa
                ON sa.id = h.statusid
             WHERE h.appealid = $1
             ORDER BY h.changedat ASC, h.id ASC`,
            [appealId]
        );

        res.json({
            appeal: result.rows[0],
            history: historyResult.rows
        });

    } catch (error) {
        console.error('Ошибка получения подробностей обращения:', error);

        res.status(500).json({
            message: 'Не удалось получить подробности обращения'
        });
    }
});

// Статистика работы сотрудников
router.get('/employees', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                e.id,
                e.lstnm,
                e.frstnm,
                e.mddlnm,
                COUNT(DISTINCT a.id) AS appeal_count,
                COUNT(DISTINCT m.id) AS message_count
             FROM employees e
             LEFT JOIN appeals a ON a.employeeid = e.id
             LEFT JOIN messagesapp m ON m.employeeid = e.id
             WHERE e.accountid NOT IN (
                SELECT id
                FROM login
                WHERE roleid IN (3, 4)
             )
             GROUP BY e.id, e.lstnm, e.frstnm, e.mddlnm
             ORDER BY appeal_count DESC, e.lstnm`
        );

        const employees = result.rows.map(employee => ({
            ...employee,
            fullName: formatName(
                employee.lstnm,
                employee.frstnm,
                employee.mddlnm
            )
        }));

        res.json({
            employees
        });

    } catch (error) {
        console.error('Ошибка получения сотрудников:', error);

        res.status(500).json({
            message: 'Не удалось получить статистику сотрудников'
        });
    }
});

module.exports = router;
