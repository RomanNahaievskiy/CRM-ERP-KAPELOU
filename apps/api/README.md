# KAPELOU API

Express + TypeScript API платформи KAPELOU.

## Вимоги

- Node.js 18 або новіший;
- MySQL 5.7 або новіший;
- можливість запускати постійний Node.js-процес на хостингу.

## Локальний запуск

1. Встановіть залежності:

   ```bash
   npm install
   ```

2. Скопіюйте `.env.example` у `.env` і внесіть реквізити MySQL.

3. Запустіть API:

   ```bash
   npm run build
   npm start
   ```

4. Відкрийте:

   ```text
   http://localhost:3000/health
   ```

У разі успіху endpoint поверне HTTP `200`:

```json
{
  "ok": true,
  "service": "kapelou-server-api",
  "database": {
    "connected": true,
    "name": "ch5e4ff3dd_KAPELOU_TEST",
    "version": "5.7.x"
  }
}
```

Якщо API працює, але MySQL недоступна, endpoint поверне HTTP `503`.

## Розгортання на shared hosting

1. Створіть Node.js application у панелі хостингу.
2. Зберіть API командою `npm run build`.
3. Вкажіть startup file `dist/server.js` або команду `npm start`.
4. Встановіть production-залежності командою `npm install --omit=dev`.
5. Додайте змінні з `.env.example` через панель хостингу. Якщо панель не
   підтримує environment variables, створіть `.env` безпосередньо на сервері.
   На Cityhost не задавайте `PORT` у `.env`: платформа автоматично передає
   через `process.env.PORT` шлях до Unix socket Node.js-застосунку.
6. Для MySQL на тому самому хостингу вкажіть шлях у `DB_SOCKET`. Його можна
   знайти командою `mysql_config --socket` або SQL-запитом
   `SHOW VARIABLES LIKE 'socket';`. Коли `DB_SOCKET` заданий, `DB_HOST` і
   `DB_PORT` не використовуються.
6. Перезапустіть Node.js application і відкрийте `/health` на призначеному
   домені або піддомені.

Не завантажуйте `.env` у Git і не розміщуйте пароль у вихідному коді.

## Міграції бази даних

Після налаштування `.env` запустіть:

```bash
npm run db:migrate
```

Команда послідовно застосує нові SQL-файли з каталогу `migrations` і запише
виконані файли в таблицю `schema_migrations`. Повторний запуск безпечний:
виконані міграції будуть пропущені.
