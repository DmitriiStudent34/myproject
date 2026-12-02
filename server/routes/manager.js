
const express = require('express');
const pool = require('../config/db');
const { checkRole } = require('../middleware/auth');

const router = express.Router();

// Доступ только руководителю
router.use(checkRole('MANAGER'));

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

// Список обращений с ответственными сотрудниками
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
                e.lstnm || ' ' || e.frstnm || ' ' ||
                    COALESCE(e.mddlnm, '') AS employee_name,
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

        res.json({
            employees: result.rows
        });

    } catch (error) {
        console.error('Ошибка получения сотрудников:', error);

        res.status(500).json({
            message: 'Не удалось получить статистику сотрудников'
        });
    }
});

module.exports = router;
