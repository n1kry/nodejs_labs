function notFound(req, res) {
    res.status(404).render('404', {
        title: '404 - Страница не найдена',
        requestedUrl: req.originalUrl
    });
}

module.exports = notFound;
