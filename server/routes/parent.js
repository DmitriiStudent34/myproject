
const express = require('express');
const pool = require('../config/db');
const { checkRole } = require('../middleware/auth');

const router = express.Router();

router.use(checkRole('PARENT'));

async function getParentId(accountId) {
    const result = await pool.query(
        'SELECT id FROM parents WHERE accountid = $1',
        [accountId]
    );

    return result.rows.length ? result.rows[0].id : null;
}

// Профиль родителя и сведения о связанных обучающихся
router.get('/profile', async (req, res) => {
    try {
        const parentResult = await pool.query(`
            SELECT
                id,
                lstnm,
                frstnm,
                mddlnm,
                birthdt,
                phone
            FROM parents
            WHERE accountid = $1
        `, [req.session.user.id]);

        if (!parentResult.rows.length) {
            return res.status(404).json({
                message: 'Профиль родителя не найден'
            });
        }

        const parent = parentResult.rows[0];

        const childrenResult = await pool.query(`
            SELECT
                s.id,
                s.lstnm,
                s.frstnm,
                s.mddlnm,
                s.birthdt,
                g.code AS group_code,
                g.title AS group_title,
                g.createdyear,
                sp.confirmdt
            FROM stparents sp
            JOIN students s ON s.id = sp.studentid
            LEFT JOIN groups g ON g.id = s.groupid
            WHERE sp.parentid = $1
            ORDER BY s.lstnm, s.frstnm
        `, [parent.id]);

        res.json({
            parent: {
                id: parent.id,
                fullName: [
                    parent.lstnm,
                    parent.frstnm,
                    parent.mddlnm
                ].filter(Boolean).join(' '),
                birthDate: parent.birthdt,
                phone: parent.phone
            },
            children: childrenResult.rows
        });

    } catch (error) {
        console.error('Ошибка загрузки профиля родителя:', error);
        res.status(500).json({
            message: 'Не удалось загрузить сведения о родителе'
        });
    }
});

// Сводная информация для главной страницы
router.get('/dashboard', async (req, res) => {
    try {
        const parentId = await getParentId(req.session.user.id);

        if (!parentId) {
            return res.status(404).json({
                message: 'Профиль родителя не найден'
            });
        }

        const result = await pool.query(`
            SELECT
                COUNT(a.id)::int AS total,
                COUNT(a.id) FILTER (
                    WHERE st.title IN ('Новое', 'Зарегистрировано', 'В работе', 'Ожидает уточнения')
                )::int AS active,
                COUNT(a.id) FILTER (
                    WHERE st.title IN ('Рассмотрено', 'Закрыто')
                )::int AS completed,
                COUNT(a.id) FILTER (
                    WHERE EXISTS (
                        SELECT 1
                        FROM messagesapp m
                        WHERE m.appealid = a.id
                    )
                )::int AS with_answers
            FROM appeals a
            LEFT JOIN LATERAL (
                SELECT h.statusid
                FROM historyapp h
                WHERE h.appealid = a.id
                ORDER BY h.changedat DESC, h.id DESC
                LIMIT 1
            ) last_status ON true
            LEFT JOIN statusesapp st ON st.id = last_status.statusid
            WHERE a.parentid = $1
        `, [parentId]);

        res.json({
            statistics: result.rows[0]
        });

    } catch (error) {
        console.error('Ошибка загрузки статистики родителя:', error);
        res.status(500).json({
            message: 'Не удалось загрузить статистику'
        });
    }
});

// Справочники для формы создания обращения
router.get('/reference-data', async (req, res) => {
    try {
        const [categories, topics, priorities] = await Promise.all([
            pool.query('SELECT id, title FROM categories ORDER BY title'),
            pool.query('SELECT id, title FROM topics ORDER BY title'),
            pool.query('SELECT id, title FROM priorities ORDER BY id')
        ]);

        res.json({
            categories: categories.rows,
            topics: topics.rows,
            priorities: priorities.rows
        });

    } catch (error) {
        console.error('Ошибка загрузки справочников родителя:', error);
        res.status(500).json({
            message: 'Не удалось загрузить данные формы'
        });
    }
});

// Список обращений родителя
router.get('/appeals', async (req, res) => {
    try {
        const parentId = await getParentId(req.session.user.id);

        if (!parentId) {
            return res.status(404).json({
                message: 'Профиль родителя не найден'
            });
        }

        const result = await pool.query(`
            SELECT
                a.id,
                a.regnumber,
                a.regdt,
                a.apptxt,
                c.title AS category,
                t.title AS topic,
                p.title AS priority,
                COALESCE(st.title, 'Новое') AS status,
                (
                    SELECT COUNT(*)
                    FROM messagesapp m
                    WHERE m.appealid = a.id
                )::int AS answers_count
            FROM appeals a
            LEFT JOIN categories c ON c.id = a.categoryid
            LEFT JOIN topics t ON t.id = a.topicid
            LEFT JOIN priorities p ON p.id = a.priorityid
            LEFT JOIN LATERAL (
                SELECT h.statusid
                FROM historyapp h
                WHERE h.appealid = a.id
                ORDER BY h.changedat DESC, h.id DESC
                LIMIT 1
            ) last_status ON true
            LEFT JOIN statusesapp st ON st.id = last_status.statusid
            WHERE a.parentid = $1
            ORDER BY a.regdt DESC, a.id DESC
        `, [parentId]);

        res.json({
            appeals: result.rows
        });

    } catch (error) {
        console.error('Ошибка загрузки обращений родителя:', error);
        res.status(500).json({
            message: 'Не удалось загрузить обращения'
        });
    }
});

// Подробная информация об одном обращении
router.get('/appeals/:id', async (req, res) => {
    try {
        const parentId = await getParentId(req.session.user.id);
        const appealId = Number(req.params.id);

        if (!parentId) {
            return res.status(404).json({
                message: 'Профиль родителя не найден'
            });
        }

        if (!Number.isInteger(appealId) || appealId <= 0) {
            return res.status(400).json({
                message: 'Некорректный номер обращения'
            });
        }

        const result = await pool.query(`
            SELECT
                a.id,
                a.regnumber,
                a.regdt,
                a.apptxt,
                c.title AS category,
                t.title AS topic,
                p.title AS priority,
                COALESCE(st.title, 'Новое') AS status,
                CONCAT_WS(' ', e.lstnm, e.frstnm, e.mddlnm) AS employee_name,
                pos.title AS employee_position
            FROM appeals a
            LEFT JOIN categories c ON c.id = a.categoryid
            LEFT JOIN topics t ON t.id = a.topicid
            LEFT JOIN priorities p ON p.id = a.priorityid
            LEFT JOIN employees e ON e.id = a.employeeid
            LEFT JOIN positions pos ON pos.id = e.positionid
            LEFT JOIN LATERAL (
                SELECT h.statusid
                FROM historyapp h
                WHERE h.appealid = a.id
                ORDER BY h.changedat DESC, h.id DESC
                LIMIT 1
            ) last_status ON true
            LEFT JOIN statusesapp st ON st.id = last_status.statusid
            WHERE a.id = $1 AND a.parentid = $2
        `, [appealId, parentId]);

        if (!result.rows.length) {
            return res.status(404).json({
                message: 'Обращение не найдено'
            });
        }

        res.json({
            appeal: result.rows[0]
        });

    } catch (error) {
        console.error('Ошибка загрузки обращения:', error);
        res.status(500).json({
            message: 'Не удалось загрузить обращение'
        });
    }
});

// Ответы сотрудников на обращение
router.get('/appeals/:id/messages', async (req, res) => {
    try {
        const parentId = await getParentId(req.session.user.id);
        const appealId = Number(req.params.id);

        if (!parentId) {
            return res.status(404).json({
                message: 'Профиль родителя не найден'
            });
        }

        const ownership = await pool.query(
            'SELECT id FROM appeals WHERE id = $1 AND parentid = $2',
            [appealId, parentId]
        );

        if (!ownership.rows.length) {
            return res.status(404).json({
                message: 'Обращение не найдено'
            });
        }

        const result = await pool.query(`
            SELECT
                m.id,
                m.sentat,
                m.mtxt,
                CONCAT_WS(' ', e.lstnm, e.frstnm, e.mddlnm) AS employee_name,
                pos.title AS employee_position
            FROM messagesapp m
            JOIN employees e ON e.id = m.employeeid
            LEFT JOIN positions pos ON pos.id = e.positionid
            WHERE m.appealid = $1
            ORDER BY m.sentat, m.id
        `, [appealId]);

        res.json({
            messages: result.rows
        });

    } catch (error) {
        console.error('Ошибка загрузки ответов:', error);
        res.status(500).json({
            message: 'Не удалось загрузить ответы'
        });
    }
});

// История изменения статусов
router.get('/appeals/:id/history', async (req, res) => {
    try {
        const parentId = await getParentId(req.session.user.id);
        const appealId = Number(req.params.id);

        if (!parentId) {
            return res.status(404).json({
                message: 'Профиль родителя не найден'
            });
        }

        const ownership = await pool.query(
            'SELECT id FROM appeals WHERE id = $1 AND parentid = $2',
            [appealId, parentId]
        );

        if (!ownership.rows.length) {
            return res.status(404).json({
                message: 'Обращение не найдено'
            });
        }

        const result = await pool.query(`
            SELECT
                h.id,
                h.changedat,
                s.title AS status
            FROM historyapp h
            JOIN statusesapp s ON s.id = h.statusid
            WHERE h.appealid = $1
            ORDER BY h.changedat, h.id
        `, [appealId]);

        res.json({
            history: result.rows
        });

    } catch (error) {
        console.error('Ошибка загрузки истории:', error);
        res.status(500).json({
            message: 'Не удалось загрузить историю обращения'
        });
    }
});

// Создание обращения родителем
router.post('/appeals', async (req, res) => {
    const {
        categoryId,
        topicId,
        priorityId,
        text
    } = req.body;

    const category = Number(categoryId);
    const topic = Number(topicId);
    const priority = Number(priorityId);
    const appealText = String(text || '').trim();

    if (!Number.isInteger(category) || category <= 0 ||
        !Number.isInteger(topic) || topic <= 0 ||
        !Number.isInteger(priority) || priority <= 0 ||
        appealText.length < 10) {
        return res.status(400).json({
            message: 'Проверьте заполнение полей. Текст обращения должен содержать не менее 10 символов'
        });
    }

    if (appealText.length > 5000) {
        return res.status(400).json({
            message: 'Текст обращения не должен превышать 5000 символов'
        });
    }

    let client;

    try {
        const parentId = await getParentId(req.session.user.id);

        if (!parentId) {
            return res.status(404).json({
                message: 'Профиль родителя не найден'
            });
        }

        client = await pool.connect();
        await client.query('BEGIN');

        const refs = await client.query(`
            SELECT
                EXISTS(SELECT 1 FROM categories WHERE id = $1) AS category_ok,
                EXISTS(SELECT 1 FROM topics WHERE id = $2) AS topic_ok,
                EXISTS(SELECT 1 FROM priorities WHERE id = $3) AS priority_ok
        `, [category, topic, priority]);

        if (!refs.rows[0].category_ok ||
            !refs.rows[0].topic_ok ||
            !refs.rows[0].priority_ok) {
            await client.query('ROLLBACK');
            return res.status(400).json({
                message: 'Выбраны некорректные значения справочников'
            });
        }

        // Назначаем обращение сотруднику с наименьшим количеством обращений.
        const employeeResult = await client.query(`
            SELECT e.id
            FROM employees e
            JOIN login l ON l.id = e.accountid
            JOIN roles r ON r.id = l.roleid
            WHERE r.cod = 'EMPLOYEE'
            ORDER BY (
                SELECT COUNT(*)
                FROM appeals a
                WHERE a.employeeid = e.id
            ), e.id
            LIMIT 1
        `);

        const employeeId = employeeResult.rows.length
            ? employeeResult.rows[0].id
            : null;

        const idResult = await client.query(
            "SELECT nextval('appeals_id_seq') AS id"
        );

        const appealId = idResult.rows[0].id;
        const year = new Date().getFullYear();
        const regNumber = `${String(appealId).padStart(3, '0')}-${year}`;

        await client.query(`
            INSERT INTO appeals
                (id, regnumber, regdt, categoryid, parentid,
                 apptxt, priorityid, topicid, employeeid)
            VALUES ($1, $2, CURRENT_DATE, $3, $4, $5, $6, $7, $8)
        `, [
            appealId,
            regNumber,
            category,
            parentId,
            appealText,
            priority,
            topic,
            employeeId
        ]);

        // Первоначальный статус обращения — «Новое».
        await client.query(`
            INSERT INTO historyapp (appealid, statusid)
            VALUES ($1, 1)
        `, [appealId]);

        await client.query('COMMIT');

        res.status(201).json({
            success: true,
            message: 'Обращение успешно отправлено',
            appealId,
            regNumber
        });

    } catch (error) {
        if (client) {
            await client.query('ROLLBACK');
        }

        console.error('Ошибка создания обращения родителем:', error);

        res.status(500).json({
            message: 'Не удалось отправить обращение'
        });

    } finally {
        if (client) {
            client.release();
        }
    }
});

module.exports = router;
