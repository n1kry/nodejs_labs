const socket = io();
const notifications = document.getElementById('notifications');
const notificationsList = document.getElementById('notifications-list');
const closeNotifications = document.getElementById('close-notifications');

closeNotifications.addEventListener('click', () => {
    notifications.hidden = true;
    notificationsList.replaceChildren();
});

socket.on('courseCreated', data => {
    const notification = document.createElement('div');
    notification.className = 'notification-item';

    const title = document.createElement('strong');
    title.textContent = `Добавлен новый курс: ${data.title}`;
    const teacher = document.createElement('span');
    teacher.textContent = `Преподаватель: ${data.teacherName}`;
    const time = document.createElement('small');
    time.textContent = new Date(data.createdAt).toLocaleString('ru-RU');
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = 'Закрыть';
    close.addEventListener('click', () => {
        notification.remove();
        notifications.hidden = notificationsList.children.length === 0;
    });

    notification.append(title, teacher, time, close);
    notificationsList.append(notification);
    notifications.hidden = false;

    setTimeout(() => {
        notification.remove();
        notifications.hidden = notificationsList.children.length === 0;
    }, 10000);
});
