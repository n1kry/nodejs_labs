const fs = require('fs');
const path = require('path');
const morgan = require('morgan');

const logsDirectory = path.join(__dirname, '..', 'logs');
fs.mkdirSync(logsDirectory, { recursive: true });

const requestLogStream = fs.createWriteStream(path.join(logsDirectory, 'requests.log'), { flags: 'a' });

morgan.token('requestDate', () => new Date().toLocaleString('ru-RU'));

const devLogger = morgan('dev');
const fileLogger = morgan(':method :url | :status | :response-time ms | :requestDate', {
    stream: requestLogStream
});

function logAdminAction(req, action, entityType, entityId) {
    console.log(`ADMIN ACTION | ${req.session.user.email} | ${action} | ${entityType} ID: ${entityId} | ${new Date().toLocaleString('ru-RU')}`);
}

module.exports = {
    devLogger,
    fileLogger,
    logAdminAction
};
