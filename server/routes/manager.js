
const express = require('express');
const router = express.Router();

const pool = require('../config/db');
const { checkRole } = require('../middleware/auth');

// Формирование ФИО в формате Фамилия И.О.
function formatName(lastName, firstName, middleName) {
    const firstInitial = firstName
        ? `${firstName.trim().charAt(0)}.`
        : '';

    const middleInitial = middleName
        ? `${middleName.trim().charAt(0)}.`
        : '';

    return [
        lastName,
        firstInitial,
        middleInitial
    ].filter(Boolean).join(' ');
}

// Все маршруты доступны только руководителю
router.use(checkRole('MANAGER'));


// =====================================================
// ПРОФИЛЬ РУКОВОДИТЕЛЯ
// =====================================================

router.get('/profile', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                e.id,
                e.lstnm,
                e.frstnm,
                e.mddlnm,
                e.birthdt,
                e.wrkphone,
                p.title AS position
            FROM employees e
            JOIN login l ON l.id = e.accountid
            LEFT JOIN positions p ON p.id = e.positionid
            WHERE l.id = $1
        `, [req.session.user.id]);

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Профиль руководителя не найден'
            });
        }

        const manager = result.rows[0];

        manager.fullName = formatName(
            manager.lstnm,
            manager.frstnm,
            manager.mddlnm
        );

        res.json({
            ...manager,
            manager
        });

    } catch (error) {
        console.error('Ошибка получения профиля руководителя:', error);

        res.status(500).json({
            message: 'Ошибка получения профиля руководителя'
        });
    }
});


// =====================================================
// СТАТИСТИКА ОБРАЩЕНИЙ
// =====================================================

router.get('/statistics', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                COUNT(a.id) AS total_appeals,

                COUNT(a.id) FILTER (
                    WHERE s.title IN ('Новое', 'Зарегистрировано')
                ) AS new_appeals,

                COUNT(a.id) FILTER (
                    WHERE s.title IN ('В работе', 'Ожидает уточнения')
                ) AS processing_appeals,

                COUNT(a.id) FILTER (
                    WHERE s.title IN ('Рассмотрено', 'Закрыто')
                ) AS completed_appeals,

                COUNT(a.id) FILTER (
                    WHERE s.id IS NULL
                ) AS without_status

            FROM appeals a

            LEFT JOIN LATERAL (
                SELECT h.statusid
                FROM historyapp h
                WHERE h.appealid = a.id
                ORDER BY h.changedat DESC, h.id DESC
                LIMIT 1
            ) last_history ON TRUE

            LEFT JOIN statusesapp s
                ON s.id = last_history.statusid
        `);

        res.json({
            statistics: result.rows[0]
        });

    } catch (error) {
        console.error('Ошибка получения статистики:', error);

        res.status(500).json({
            message: 'Ошибка получения статистики'
        });
    }
});


// =====================================================
// СПИСОК ОБРАЩЕНИЙ
// =====================================================

router.get('/appeals', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                a.id,
                a.regnumber,
                a.regdt,
                a.apptxt,

                CONCAT_WS(
                    ' ',
                    p.lstnm,
                    LEFT(BTRIM(p.frstnm), 1) || '.',
                    LEFT(BTRIM(p.mddlnm), 1) || '.'
                ) AS parent_name,

                c.title AS category,
                t.title AS topic,
                pr.title AS priority,

                CASE
                    WHEN e.id IS NOT NULL THEN
                        CONCAT_WS(
                            ' ',
                            e.lstnm,
                            LEFT(BTRIM(e.frstnm), 1) || '.',
                            LEFT(BTRIM(e.mddlnm), 1) || '.'
                        )
                    ELSE ''
                END AS employee_name,

                s.title AS status

            FROM appeals a

            LEFT JOIN parents p
                ON p.id = a.parentid

            LEFT JOIN categories c
                ON c.id = a.categoryid

            LEFT JOIN topics t
                ON t.id = a.topicid

            LEFT JOIN priorities pr
                ON pr.id = a.priorityid

            LEFT JOIN employees e
                ON e.id = a.employeeid

            LEFT JOIN LATERAL (
                SELECT h.statusid
                FROM historyapp h
                WHERE h.appealid = a.id
                ORDER BY h.changedat DESC, h.id DESC
                LIMIT 1
            ) last_history ON TRUE

            LEFT JOIN statusesapp s
                ON s.id = last_history.statusid

            ORDER BY a.regdt DESC, a.id DESC
        `);

        res.json({
            appeals: result.rows
        });

    } catch (error) {
        console.error('Ошибка получения обращений:', error);

        res.status(500).json({
            message: 'Ошибка получения обращений'
        });
    }
});


// =====================================================
// ПОДРОБНОСТИ ОТДЕЛЬНОГО ОБРАЩЕНИЯ
// =====================================================

router.get('/appeals/:id', async (req, res) => {
    try {
        const appealId = Number(req.params.id);

        if (!Number.isInteger(appealId) || appealId <= 0) {
            return res.status(400).json({
                message: 'Некорректный номер обращения'
            });
        }

        const appealResult = await pool.query(`
            SELECT
                a.id,
                a.regnumber,
                a.regdt,
                a.apptxt,

                CONCAT_WS(
                    ' ',
                    p.lstnm,
                    LEFT(BTRIM(p.frstnm), 1) || '.',
                    LEFT(BTRIM(p.mddlnm), 1) || '.'
                ) AS parent_name,

                c.title AS category,
                t.title AS topic,
                pr.title AS priority,

                CASE
                    WHEN e.id IS NOT NULL THEN
                        CONCAT_WS(
                            ' ',
                            e.lstnm,
                            LEFT(BTRIM(e.frstnm), 1) || '.',
                            LEFT(BTRIM(e.mddlnm), 1) || '.'
                        )
                    ELSE ''
                END AS employee_name,

                s.title AS status

            FROM appeals a

            LEFT JOIN parents p
                ON p.id = a.parentid

            LEFT JOIN categories c
                ON c.id = a.categoryid

            LEFT JOIN topics t
                ON t.id = a.topicid

            LEFT JOIN priorities pr
                ON pr.id = a.priorityid

            LEFT JOIN employees e
                ON e.id = a.employeeid

            LEFT JOIN LATERAL (
                SELECT h.statusid
                FROM historyapp h
                WHERE h.appealid = a.id
                ORDER BY h.changedat DESC, h.id DESC
                LIMIT 1
            ) last_history ON TRUE

            LEFT JOIN statusesapp s
                ON s.id = last_history.statusid

            WHERE a.id = $1
        `, [appealId]);

        if (appealResult.rows.length === 0) {
            return res.status(404).json({
                message: 'Обращение не найдено'
            });
        }

        const historyResult = await pool.query(`
            SELECT
                s.title AS status,
                h.changedat
            FROM historyapp h
            JOIN statusesapp s
                ON s.id = h.statusid
            WHERE h.appealid = $1
            ORDER BY h.changedat ASC, h.id ASC
        `, [appealId]);

        res.json({
            appeal: appealResult.rows[0],
            history: historyResult.rows
        });

    } catch (error) {
        console.error('Ошибка получения подробностей обращения:', error);

        res.status(500).json({
            message: 'Ошибка получения подробностей обращения'
        });
    }
});


// =====================================================
// СПИСОК СОТРУДНИКОВ
// =====================================================

router.get('/employees', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                e.id,
                e.lstnm,
                e.frstnm,
                e.mddlnm,
                e.birthdt,
                e.wrkphone,
                p.title AS position,

                CONCAT_WS(
                    ' ',
                    e.lstnm,
                    LEFT(BTRIM(e.frstnm), 1) || '.',
                    LEFT(BTRIM(e.mddlnm), 1) || '.'
                ) AS "fullName",

                (
                    SELECT COUNT(*)
                    FROM appeals a
                    WHERE a.employeeid = e.id
                ) AS appeal_count,

                (
                    SELECT COUNT(*)
                    FROM messagesapp m
                    WHERE m.employeeid = e.id
                ) AS message_count

            FROM employees e

            LEFT JOIN positions p
                ON p.id = e.positionid

            LEFT JOIN login l
                ON l.id = e.accountid

            WHERE l.roleid NOT IN (3, 4)

            ORDER BY e.lstnm, e.frstnm, e.mddlnm
        `);

        res.json({
            employees: result.rows
        });

    } catch (error) {
        console.error('Ошибка получения списка сотрудников:', error);

        res.status(500).json({
            message: 'Ошибка получения списка сотрудников'
        });
    }
});


// =====================================================
// ОТЧЁТЫ РУКОВОДИТЕЛЯ
// =====================================================

router.get('/reports', async (req, res) => {
    try {
        const { from, to } = req.query;

        // Проверка дат периода
        const datePattern = /^\d{4}-\d{2}-\d{2}$/;

        if (
            (from && !datePattern.test(from)) ||
            (to && !datePattern.test(to))
        ) {
            return res.status(400).json({
                message: 'Некорректный формат даты. Используйте ГГГГ-ММ-ДД.'
            });
        }

        if (from && to && from > to) {
            return res.status(400).json({
                message: 'Начальная дата не может быть позже конечной.'
            });
        }

        const params = [from || null, to || null];

        // Общая статистика
        const summaryResult = await pool.query(`
            WITH filtered_appeals AS (
                SELECT
                    a.id,
                    s.title AS status

                FROM appeals a

                LEFT JOIN LATERAL (
                    SELECT h.statusid
                    FROM historyapp h
                    WHERE h.appealid = a.id
                    ORDER BY h.changedat DESC, h.id DESC
                    LIMIT 1
                ) last_history ON TRUE

                LEFT JOIN statusesapp s
                    ON s.id = last_history.statusid

                WHERE
                    ($1::date IS NULL OR a.regdt >= $1::date)
                    AND
                    ($2::date IS NULL OR a.regdt < $2::date + INTERVAL '1 day')
            )

            SELECT
                COUNT(*) AS total_appeals,

                COUNT(*) FILTER (
                    WHERE status IN ('Новое', 'Зарегистрировано')
                ) AS new_appeals,

                COUNT(*) FILTER (
                    WHERE status IN ('В работе', 'Ожидает уточнения')
                ) AS processing_appeals,

                COUNT(*) FILTER (
                    WHERE status IN ('Рассмотрено', 'Закрыто')
                ) AS completed_appeals,

                COUNT(*) FILTER (
                    WHERE status IS NULL
                ) AS without_status

            FROM filtered_appeals
        `, params);

        // Данные о работе сотрудников
        const employeesResult = await pool.query(`
            WITH filtered_appeals AS (
                SELECT
                    a.id,
                    a.employeeid,
                    a.regdt,
                    s.title AS status

                FROM appeals a

                LEFT JOIN LATERAL (
                    SELECT h.statusid
                    FROM historyapp h
                    WHERE h.appealid = a.id
                    ORDER BY h.changedat DESC, h.id DESC
                    LIMIT 1
                ) last_history ON TRUE

                LEFT JOIN statusesapp s
                    ON s.id = last_history.statusid

                WHERE
                    ($1::date IS NULL OR a.regdt >= $1::date)
                    AND
                    ($2::date IS NULL OR a.regdt < $2::date + INTERVAL '1 day')
            )

            SELECT
                e.id,
                CONCAT_WS(
                    ' ',
                    e.lstnm,
                    LEFT(BTRIM(e.frstnm), 1) || '.',
                    LEFT(BTRIM(e.mddlnm), 1) || '.'
                ) AS full_name,

                p.title AS position,

                COUNT(DISTINCT fa.id) AS appeal_count,

                COUNT(DISTINCT fa.id) FILTER (
                    WHERE fa.status IN ('Рассмотрено', 'Закрыто')
                ) AS completed_count,

                COUNT(DISTINCT m.id) AS message_count

            FROM employees e

            LEFT JOIN positions p
                ON p.id = e.positionid

            LEFT JOIN login l
                ON l.id = e.accountid

            LEFT JOIN filtered_appeals fa
                ON fa.employeeid = e.id

            LEFT JOIN messagesapp m
                ON m.employeeid = e.id
                AND ($1::date IS NULL OR m.sentat >= $1::date)
                AND ($2::date IS NULL OR m.sentat < $2::date + INTERVAL '1 day')

            WHERE l.roleid NOT IN (3, 4)

            GROUP BY
                e.id,
                e.lstnm,
                e.frstnm,
                e.mddlnm,
                p.title

            ORDER BY e.lstnm, e.frstnm
        `, params);

        // Среднее время обработки завершённых обращений
        const durationResult = await pool.query(`
            WITH filtered_appeals AS (
                SELECT
                    a.id,
                    a.regdt,
                    a.employeeid,
                    c.title AS category,

                    (
                        SELECT MIN(h.changedat)
                        FROM historyapp h
                        JOIN statusesapp st
                            ON st.id = h.statusid
                        WHERE
                            h.appealid = a.id
                            AND st.title IN ('Рассмотрено', 'Закрыто')
                    ) AS completed_at

                FROM appeals a

                LEFT JOIN categories c
                    ON c.id = a.categoryid

                WHERE
                    ($1::date IS NULL OR a.regdt >= $1::date)
                    AND
                    ($2::date IS NULL OR a.regdt < $2::date + INTERVAL '1 day')
            )

            SELECT
                COUNT(*) FILTER (
                    WHERE completed_at IS NOT NULL
                ) AS completed_count,

                ROUND(
                    AVG(
                        EXTRACT(EPOCH FROM (completed_at - regdt)) / 3600
                    ) FILTER (
                        WHERE completed_at IS NOT NULL
                    )::numeric,
                    1
                ) AS average_hours

            FROM filtered_appeals
        `, params);

        // Распределение обращений по категориям
        const categoriesResult = await pool.query(`
            SELECT
                c.id,
                c.title AS category,
                COUNT(a.id) AS appeal_count

            FROM categories c

            LEFT JOIN appeals a
                ON a.categoryid = c.id
                AND ($1::date IS NULL OR a.regdt >= $1::date)
                AND ($2::date IS NULL OR a.regdt < $2::date + INTERVAL '1 day')

            GROUP BY c.id, c.title
            ORDER BY appeal_count DESC, c.title
        `, params);

        res.json({
            reports: {
                period: {
                    from: from || null,
                    to: to || null
                },
                summary: summaryResult.rows[0],
                employees: employeesResult.rows,
                duration: durationResult.rows[0],
                categories: categoriesResult.rows
            }
        });

    } catch (error) {
        console.error('Ошибка формирования отчётов:', error);

        res.status(500).json({
            message: 'Ошибка формирования отчётов'
        });
    }
});


module.exports = router;
