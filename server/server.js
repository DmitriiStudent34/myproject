
require('dotenv').config({
    path: require('path').resolve(__dirname, '..', '.env')
});

const express = require('express');
const pool = require('./config/db');

const app = express();
const PORT = process.env.PORT || 3000;

// Обработка JSON-запросов
app.use(express.json());

// Проверка работы сервера
app.get('/', (req, res) => {
    res.send('Сервер веб-приложения работает!');
});

// Проверка подключения к PostgreSQL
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
        console.error('Ошибка подключения к БД:', error.message);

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
