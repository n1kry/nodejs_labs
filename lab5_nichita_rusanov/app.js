const path = require('path');
const http = require('http');
const express = require('express');
const dotenv = require('dotenv');
const session = require('express-session');
const { Server } = require('socket.io');

dotenv.config({ path: path.join(__dirname, '.env') });

const authRoutes = require('./routes/authRoutes');
const courseRoutes = require('./routes/courseRoutes');
const teacherRoutes = require('./routes/teacherRoutes');
const statisticsRoutes = require('./routes/statisticsRoutes');
const { devLogger, fileLogger } = require('./middleware/logger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');
const { sequelize } = require('./models');
const seedDatabase = require('./models/seed');

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const port = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('io', io);

app.use(devLogger);
app.use(fileLogger);
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60,
        httpOnly: true,
        sameSite: 'lax'
    }
}));

app.use((req, res, next) => {
    res.locals.currentUser = req.session.user || null;
    next();
});

app.use('/', authRoutes);
app.use('/', courseRoutes);
app.use('/', teacherRoutes);
app.use('/', statisticsRoutes);
app.use(notFound);
app.use(errorHandler);

io.on('connection', () => {
    console.log('WebSocket client connected');
});

async function startServer() {
    try {
        if (!process.env.SESSION_SECRET) {
            throw new Error('SESSION_SECRET не настроен в .env');
        }

        await sequelize.authenticate();
        console.log('Database connection established');
        await sequelize.sync();
        console.log('Database tables synchronized');
        await seedDatabase();

        server.listen(port, () => {
            console.log(`Сервер запущен: http://localhost:${port}`);
        });
    } catch (error) {
        console.error(`Ошибка запуска приложения: ${error.message}`);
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
