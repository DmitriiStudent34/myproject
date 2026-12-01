
require('dotenv').config({
    path: require('path').resolve(__dirname, '..', '.env')
});

const express = require('express');
const session = require('express-session');
const pool = require('./config/db');
const authRoutes = require('./routes/auth');

const app = express();
const PORT = process.env.PORT || 3000;

// Настройка сессий пользователей
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: false,
        maxAge: 8 * 60 * 60 * 1000
    }
}));

// Обработка JSON-запросов
app.use(express.json());

// Авторизация
app.use('/api/auth', authRoutes);

// Раздача клиентской части приложения
app.use(express.static(
    require('path').resolve(__dirname, '..', 'client')
));

// Проверка работы сервера
app.get('/', (req, res) => {
    res.send('Сервер веб-приложения работает');
});

// Проверка подключения к БД
app.get('/api/health', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT current_database() AS database, NOW() AS server_time'
        );

        res.json({
            status: 'OK',
            message: 'Подключение к PostgreSQL успешно',
            database: result.rows[0].database,
            serverTime: result.rows[0].server_time
        });
    } catch (error) {
        console.error('Ошибка подключения к БД:', error);

        res.status(500).json({
            status: 'ERROR',
            message: 'Не удалось подключиться к PostgreSQL'
        });
    }
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`Сервер запущен: http://localhost:${PORT}`);
});
