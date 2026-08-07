import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const uk = {
  account: { label: "Організація", roles: { customer_admin: "Адміністратор кабінету" }, portal: "Особистий кабінет" },
  nav: { label: "Навігація кабінету", mobileLabel: "Мобільна навігація", dashboard: "Головна", equipment: "Обладнання", service: "Сервіс", maintenance: "Обслуговування", documents: "Документи", more: "Ще" },
  dashboard: { greeting: "Вітаємо, {{name}}!", intro: "Огляд вашого обладнання та сервісного обслуговування.", summary: "Короткий огляд" },
  actions: { notifications: "Сповіщення", open: "Відкрити", viewAll: "Переглянути всі" },
  stats: { equipment: "Моє обладнання", operational: "{{count}} працює справно", requests: "Активні звернення", inProgress: "Зараз у роботі", maintenance: "Найближче ТО", daysLeft: "Через {{count}} днів", coverage: "Під покриттям", covered: "Усе обладнання" },
  service: { create: "Створити звернення", created: "Форму звернення відкрито" },
  equipment: { title: "Моє обладнання", subtitle: "Останні одиниці встановленої бази", nextMaintenance: "Наступне ТО", overdue: "Прострочено на {{count}} дні" },
  requests: { title: "Активні звернення", subtitle: "Останні зміни статусу" },
  status: { operational: "Працює", attention: "Потребує уваги", inProgress: "У роботі", new: "Нове" },
  support: { title: "Потрібна допомога?", subtitle: "Служба підтримки KAPELOU", action: "Зв’язатися", needHelp: "Потрібна допомога?", description: "Наша сервісна команда на зв’язку у робочі дні з 08:00 до 18:00.", contact: "Зв’язатися з підтримкою", called: "Контакти підтримки відкрито" },
  auth: { portalLabel: "Особистий кабінет клієнта", brandTitle: "Ваше обладнання. Завжди під контролем.", brandText: "Стан обладнання, сервісні звернення, планове обслуговування та документи в одному місці.", title: "Вхід до кабінету", subtitle: "Введіть облікові дані, надані адміністратором KAPELOU.", email: "Email", password: "Пароль", submit: "Увійти", submitting: "Зачекайте…", logout: "Вийти", help: "Проблеми зі входом? Зверніться до служби підтримки KAPELOU.", reset: { forgot: "Забули пароль?", requestTitle: "Відновлення пароля", requestSubtitle: "Введіть email. Якщо обліковий запис існує, ми надішлемо інструкцію.", send: "Надіслати інструкцію", requested: "Якщо такий обліковий запис існує, лист уже надіслано.", confirmTitle: "Новий пароль", confirmSubtitle: "Встановіть новий пароль довжиною щонайменше 12 символів.", newPassword: "Новий пароль", confirmPassword: "Повторіть пароль", save: "Зберегти пароль", completed: "Пароль змінено. Тепер можна увійти.", back: "Повернутися до входу" }, errors: { INVALID_CREDENTIALS: "Неправильний email або пароль.", TOO_MANY_ATTEMPTS: "Забагато спроб. Повторіть пізніше.", LOGIN_REQUEST_FAILED: "Не вдалося з’єднатися із сервером. Спробуйте пізніше.", RESET_REQUEST_FAILED: "Не вдалося надіслати запит. Спробуйте пізніше.", RESET_CONFIRM_FAILED: "Не вдалося змінити пароль.", INVALID_RESET_TOKEN: "Посилання недійсне або його термін минув.", PASSWORDS_DO_NOT_MATCH: "Паролі не збігаються." } },
};

const en = {
  account: { label: "Organization", roles: { customer_admin: "Portal administrator" }, portal: "Customer portal" },
  nav: { label: "Portal navigation", mobileLabel: "Mobile navigation", dashboard: "Home", equipment: "Equipment", service: "Service", maintenance: "Maintenance", documents: "Documents", more: "More" },
  dashboard: { greeting: "Welcome, {{name}}!", intro: "Overview of your equipment and service maintenance.", summary: "Summary" },
  actions: { notifications: "Notifications", open: "Open", viewAll: "View all" },
  stats: { equipment: "My equipment", operational: "{{count}} operating normally", requests: "Active requests", inProgress: "Currently in progress", maintenance: "Next maintenance", daysLeft: "In {{count}} days", coverage: "Under coverage", covered: "All equipment" },
  service: { create: "Create request", created: "Request form opened" },
  equipment: { title: "My equipment", subtitle: "Latest installed base units", nextMaintenance: "Next maintenance", overdue: "Overdue by {{count}} days" },
  requests: { title: "Active requests", subtitle: "Latest status changes" },
  status: { operational: "Operational", attention: "Needs attention", inProgress: "In progress", new: "New" },
  support: { title: "Need help?", subtitle: "KAPELOU support team", action: "Contact", needHelp: "Need help?", description: "Our service team is available on business days from 08:00 to 18:00.", contact: "Contact support", called: "Support contacts opened" },
  auth: { portalLabel: "Customer portal", brandTitle: "Your equipment. Always under control.", brandText: "Equipment status, service requests, scheduled maintenance, and documents in one place.", title: "Sign in", subtitle: "Enter the credentials provided by your KAPELOU administrator.", email: "Email", password: "Password", submit: "Sign in", submitting: "Please wait…", logout: "Sign out", help: "Having trouble signing in? Contact KAPELOU support.", reset: { forgot: "Forgot password?", requestTitle: "Reset password", requestSubtitle: "Enter your email. If the account exists, we will send instructions.", send: "Send instructions", requested: "If the account exists, an email has been sent.", confirmTitle: "New password", confirmSubtitle: "Set a new password with at least 12 characters.", newPassword: "New password", confirmPassword: "Confirm password", save: "Save password", completed: "Password changed. You can now sign in.", back: "Back to sign in" }, errors: { INVALID_CREDENTIALS: "Incorrect email or password.", TOO_MANY_ATTEMPTS: "Too many attempts. Try again later.", LOGIN_REQUEST_FAILED: "Could not connect to the server. Try again later.", RESET_REQUEST_FAILED: "Could not send the request. Try again later.", RESET_CONFIRM_FAILED: "Could not change the password.", INVALID_RESET_TOKEN: "The link is invalid or has expired.", PASSWORDS_DO_NOT_MATCH: "Passwords do not match." } },
};

void i18n.use(initReactI18next).init({ resources: { uk: { translation: uk }, en: { translation: en } }, lng: localStorage.getItem("kapelou-language") ?? "uk", fallbackLng: "uk", interpolation: { escapeValue: false } });
i18n.on("languageChanged", language => localStorage.setItem("kapelou-language", language));

export default i18n;
