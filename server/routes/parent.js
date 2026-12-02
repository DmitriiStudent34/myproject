
const express = require('express');
const pool = require('../config/db');
const { checkRole } = require('../middleware/auth');

const router = express.Router();

// Все маршруты доступны только авторизованным родителям
router.use(checkRole('PARENT'));

// Получение информации о родителе
router.get('/profile', async (req, res) => {
    try {
        const accountId = req.session.user.id;

        const result = await pool.query(
            `SELECT
                p.id,
                p.lstnm,
                p.frstnm,
                p.mddlnm,
                p.birthdt,
                p.phone
             FROM parents p
             WHERE p.accountid = $1`,
            [accountId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Данные родителя не найдены'
            });
        }

        const parent = result.rows[0];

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
            }
        });

    } catch (error) {
        console.error('Ошибка получения профиля родителя:', error);

        res.status(500).json({
            message: 'Не удалось получить данные родителя'
        });
    }
});

// Получение списка детей родителя
router.get('/children', async (req, res) => {
    try {
        const accountId = req.session.user.id;

        const result = await pool.query(
            `SELECT
                s.id,
                s.lstnm,
                s.frstnm,
                s.mddlnm,
                s.birthdt,
                g.code AS group_code,
                g.title AS group_title
             FROM parents p
             JOIN stparents sp ON sp.parentid = p.id
             JOIN students s ON s.id = sp.studentid
             LEFT JOIN groups g ON g.id = s.groupid
             WHERE p.accountid = $1
             ORDER BY s.lstnm, s.frstnm`,
            [accountId]
        );

        const children = result.rows.map(student => ({
            id: student.id,
            fullName: [
                student.lstnm,
                student.frstnm,
                student.mddlnm
            ].filter(Boolean).join(' '),
            birthDate: student.birthdt,
            groupCode: student.group_code,
            groupTitle: student.group_title
        }));

        res.json({ children });

    } catch (error) {
        console.error('Ошибка получения детей:', error);

        res.status(500).json({
            message: 'Не удалось получить список детей'
        });
    }
});

// Получение обращений родителя
router.get('/appeals', async (req, res) => {
    try {
        const accountId = req.session.user.id;

        const result = await pool.query(
            `SELECT
                a.id,
                a.regnumber,
                a.regdt,
                a.apptxt,
                c.title AS category,
                t.title AS topic,
                pr.title AS priority,
                COALESCE(
                    (
                        SELECT sa.title
                        FROM historyapp h
                        JOIN statusesapp sa ON sa.id = h.statusid
                        WHERE h.appealid = a.id
                        ORDER BY h.changedat DESC, h.id DESC
                        LIMIT 1
                    ),
                    'Не указан'
                ) AS status
             FROM appeals a
             JOIN parents p ON p.id = a.parentid
             LEFT JOIN categories c ON c.id = a.categoryid
             LEFT JOIN topics t ON t.id = a.topicid
             LEFT JOIN priorities pr ON pr.id = a.priorityid
             WHERE p.accountid = $1
             ORDER BY a.regdt DESC, a.id DESC`,
            [accountId]
        );

        res.json({
            appeals: result.rows
        });

    } catch (error) {
        console.error('Ошибка получения обращений:', error);

        res.status(500).json({
            message: 'Не удалось получить обращения'
        });
    }
});

module.exports = router;
