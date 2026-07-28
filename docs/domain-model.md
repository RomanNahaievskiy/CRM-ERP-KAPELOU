# KAPELOU domain model

## Основні правила

- Один клієнт має багато локацій, контактів і договорів.
- Контакт може бути закріплений за кількома локаціями клієнта.
- Один договір покриває багато локацій і багато типів послуг.
- Одне звернення може мати багато виїздів і багато протоколів.
- Протокол може мати багато виконавців, але підписант обирається лише серед них.
- Протокол може стосуватися багатьох одиниць обладнання.
- Несправні деталі та використані матеріали зберігаються окремо.
- Поля відрядження, які ще не визначені бізнесом, до першої версії не входять.

## ER-схема

```mermaid
erDiagram
  CUSTOMERS ||--o{ CUSTOMER_LOCATIONS : has
  CUSTOMERS ||--o{ AUTHORIZED_PEOPLE : has
  CUSTOMER_LOCATIONS ||--o{ LOCATION_AUTHORIZED_PEOPLE : assigns
  AUTHORIZED_PEOPLE ||--o{ LOCATION_AUTHORIZED_PEOPLE : assigned

  CUSTOMERS ||--o{ CONTRACTS : signs
  CONTRACTS ||--o{ CONTRACT_LOCATIONS : covers
  CUSTOMER_LOCATIONS ||--o{ CONTRACT_LOCATIONS : covered_by
  CONTRACTS ||--o{ CONTRACT_SERVICE_TYPES : includes
  SERVICE_TYPES ||--o{ CONTRACT_SERVICE_TYPES : included_in

  CUSTOMER_LOCATIONS ||--o{ EQUIPMENT : contains
  SERVICE_TYPES ||--o{ OPERATIONS : groups

  CUSTOMERS ||--o{ SERVICE_REQUESTS : creates
  CUSTOMER_LOCATIONS ||--o{ SERVICE_REQUESTS : receives
  AUTHORIZED_PEOPLE o|--o{ SERVICE_REQUESTS : reports
  SERVICE_TYPES ||--o{ SERVICE_REQUESTS : classifies

  SERVICE_REQUESTS ||--o{ SERVICE_VISITS : requires
  SERVICE_REQUESTS ||--o{ SERVICE_PROTOCOLS : produces
  CONTRACTS o|--o{ SERVICE_PROTOCOLS : covers

  SERVICE_PROTOCOLS ||--o{ PROTOCOL_EXECUTORS : performed_by
  EMPLOYEES ||--o{ PROTOCOL_EXECUTORS : performs
  SERVICE_PROTOCOLS ||--o{ PROTOCOL_EQUIPMENT : services
  EQUIPMENT ||--o{ PROTOCOL_EQUIPMENT : serviced
  SERVICE_PROTOCOLS ||--o{ PROTOCOL_OPERATIONS : contains
  OPERATIONS o|--o{ PROTOCOL_OPERATIONS : references
  SERVICE_PROTOCOLS ||--o{ PROTOCOL_MATERIALS : consumes
  MATERIALS o|--o{ PROTOCOL_MATERIALS : references
  SERVICE_PROTOCOLS ||--o{ PROTOCOL_FAULTY_PARTS : finds
  MATERIALS o|--o{ PROTOCOL_FAULTY_PARTS : references
  SERVICE_PROTOCOLS ||--o{ GENERATED_DOCUMENTS : generates
```

## Маршрут сервісного інженера

```text
Клієнт і локація
→ звернення та контакт
→ вид робіт і договір
→ обладнання та несправність
→ роботи й виконавці
→ матеріали та деталі
→ результат
→ виїзд і транспорт
→ перевірка та створення протоколу
```

Кроки форми показуються умовно залежно від категорії звернення, гарантійності,
режиму роботи, наявності несправності та договору.
