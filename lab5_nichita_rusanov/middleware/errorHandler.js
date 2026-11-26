function errorHandler(err, req, res, next) {
    console.error(err);

    if (res.headersSent) {
        return next(err);
    }

    let status = err.status || 500;
    let message = 'Внутренняя ошибка сервера';

    if (err.name === 'SequelizeUniqueConstraintError') {
        status = 409;
        message = 'Такой email уже используется';
    } else if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeForeignKeyConstraintError') {
        status = 400;
        message = 'Переданы некорректные данные';
    } else if (status === 403) {
        message = 'Недостаточно прав для выполнения действия';
    } else if (status === 404) {
        message = 'Запрошенная страница или запись не найдена';
    } else if (status === 409) {
        message = err.message || 'Конфликт данных';
    } else if (status === 400 || status === 401) {
        message = err.message || 'Некорректный запрос';
    }

    if (status === 404) {
        return res.status(404).render('404', {
            title: '404 - Не найдено',
            requestedUrl: req.originalUrl
        });
    }

    if (status === 403) {
        return res.status(403).render('403', {
            title: '403 - Доступ запрещён'
        });
    }

    res.status(status).render('error', {
        title: `${status} - Ошибка`,
        status,
        message
    });
}

module.exports = errorHandler;
