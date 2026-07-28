# KAPELOU CRM/ERP

Монорепозиторій сервісної CRM/ERP-платформи.

## Структура

```text
.
├── apps/
│   ├── web/                         React + TypeScript + Vite
│   │   └── src/
│   │       ├── api/                 HTTP-клієнти
│   │       ├── App.tsx
│   │       └── main.tsx
│   └── api/                         Express + TypeScript + MySQL
│       ├── migrations/              версійовані SQL-міграції
│       └── src/
│           ├── config/              environment-конфігурація
│           ├── database/            MySQL pool
│           ├── middleware/          Express middleware
│           ├── modules/             бізнес-модулі API
│           └── scripts/             CLI-команди
├── integrations/
│   └── google-apps-script/          GAS, Google Docs/Sheets/Drive
├── packages/
│   └── shared/                      спільні TypeScript-контракти
├── docs/
│   └── domain-model.md              ER-модель і бізнес-правила
├── package.json                     npm workspaces і кореневі команди
└── package-lock.json                єдиний lock-файл
```

## Початок роботи

```bash
npm install
npm run build
```

Для локальної розробки API й frontend запускаються у двох терміналах:

```bash
npm run dev:api
npm run dev:web
```

React буде доступний на `http://localhost:5173`, API — на
`http://localhost:3000`. Vite проксіює `/api` на Express.

## Команди

```bash
npm run build
npm run build:api
npm run build:web
npm run check
npm run db:migrate
npm run db:inspect
```

На shared hosting API можна компілювати окремо:

```bash
npm run build:api
```

React/Vite збирається локально або в CI командою `npm run build:web`, оскільки
production-сервер не зобов'язаний мати сумісне середовище для нативного Rollup.
Готовий каталог `apps/web/dist` завантажується на сервер у ту саму monorepo-
структуру. Express автоматично віддає його як SPA, тоді як API залишається під
шляхом `/api`.

## Google Apps Script

Інтеграція ізольована від основного застосунку:

```bash
cd integrations/google-apps-script
clasp push
```

GAS залишається додатковим інструментом для Google Docs, Sheets і Drive, а не
основним сховищем даних.

Опис узгодженої предметної області знаходиться у
[`docs/domain-model.md`](docs/domain-model.md).
