
require('dotenv').config({
    path: require('path').resolve(__dirname, '..', '.env')
});

const express = require('express');
const session = require('express-session');
const path = require('path');

const pool = require('./config/db');

const authRoutes = require('./routes/auth');
const parentRoutes = require('./routes/parent');
const employeeRoutes = require('./routes/employee');
const managerRoutes = require('./routes/manager');
const adminRoutes = require('./routes/admin');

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

// Маршруты авторизации
app.use('/api/auth', authRoutes);

// Маршруты родителя
app.use('/api/parent', parentRoutes);

// Маршруты сотрудника
app.use('/api/employee', employeeRoutes);

// Маршруты руководителя
app.use('/api/manager', managerRoutes);

// Маршруты администратора
app.use('/api/admin', adminRoutes);

// Проверка подключения к базе данных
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

// Раздача клиентской части приложения
app.use(express.static(
    path.resolve(__dirname, '..', 'client')
));

// Запуск сервера
app.listen(PORT, () => {
    console.log(`Сервер запущен: http://localhost:${PORT}`);
});
