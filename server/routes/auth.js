
const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/db');

const router = express.Router();

// Вход пользователя
router.post('/login', async (req, res) => {
    try {
        const { login, password } = req.body;

        if (!login || !password) {
            return res.status(400).json({
                message: 'Введите логин и пароль'
            });
        }

        const result = await pool.query(
            `SELECT
                l.id,
                l.login,
                l.pass,
                l.roleid,
                r.cod AS role_code,
                r.title AS role_title
             FROM login l
             JOIN roles r ON r.id = l.roleid
             WHERE l.login = $1`,
            [login]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: 'Неверный логин или пароль'
            });
        }

        const user = result.rows[0];

        const passwordValid = await bcrypt.compare(
            password,
            user.pass
        );

        if (!passwordValid) {
            return res.status(401).json({
                message: 'Неверный логин или пароль'
            });
        }

        req.session.regenerate((error) => {
            if (error) {
                return res.status(500).json({
                    message: 'Ошибка создания сессии'
                });
            }

            req.session.user = {
                id: user.id,
                login: user.login,
                roleid: user.roleid,
                role_code: user.role_code,
                role_title: user.role_title
            };

            req.session.save((error) => {
                if (error) {
                    return res.status(500).json({
                        message: 'Ошибка сохранения сессии'
                    });
                }

                res.json({
                    message: 'Вход в систему выполнен',
                    user: req.session.user
                });
            });
        });

    } catch (error) {
        console.error('Ошибка авторизации:', error);

        res.status(500).json({
            message: 'Внутренняя ошибка сервера'
        });
    }
});

// Получение данных текущего пользователя
router.get('/me', (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({
            message: 'Пользователь не авторизован'
        });
    }

    res.json({
        user: req.session.user
    });
});

// Выход пользователя
router.post('/logout', (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                message: 'Ошибка выхода из системы'
            });
        }

        res.clearCookie('connect.sid');

        res.json({
            message: 'Выход из системы выполнен'
        });
    });
});

module.exports = router;
