const path = require('path');
const express = require('express');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') });

const courseRoutes = require('./routes/courseRoutes');
const teacherRoutes = require('./routes/teacherRoutes');
const statisticsRoutes = require('./routes/statisticsRoutes');
const logger = require('./middleware/logger');
const { sequelize } = require('./models');
const seedDatabase = require('./models/seed');

const app = express();
const port = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(logger);
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', courseRoutes);
app.use('/', teacherRoutes);
app.use('/', statisticsRoutes);

app.use((req, res) => {
    res.status(404).render('404', {
        title: '404 - Страница не найдена',
        requestedUrl: req.originalUrl
    });
});

app.use((err, req, res, next) => {
    console.error(err);

    if (res.headersSent) {
        return next(err);
    }

    res.status(500).render('error', {
        title: 'Ошибка сервера'
    });
});

async function startServer() {
    try {
        await sequelize.authenticate();
        console.log('Database connection established');

        await sequelize.sync();
        console.log('Database tables synchronized');

        await seedDatabase();

        app.listen(port, () => {
            console.log(`Сервер запущен: http://localhost:${port}`);
        });
    } catch (error) {
        console.error(`Ошибка подключения или инициализации базы данных: ${error.message}`);
        console.error('Проверьте параметры в .env и убедитесь, что база данных node_courses создана.');

        try {
            await sequelize.close();
        } catch (closeError) {
            console.error(`Ошибка закрытия подключения: ${closeError.message}`);
        }

        process.exitCode = 1;
        process.exit();
    }
}

startServer();
