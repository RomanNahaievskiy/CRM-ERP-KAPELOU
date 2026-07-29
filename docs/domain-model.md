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

Кроки форми показуються умовно залежно від типу послуги, гарантійності,
режиму роботи, наявності несправності та договору.

## Договори та покриття обладнання

Договір має один із двох видів:

- `equipment_supply` — договір постачання обладнання;
- `service` — договір технічної підтримки та обслуговування.

Договір постачання має специфікації (`contract_specifications`). Позиції
специфікації (`supply_contract_items`) можуть бути пов’язані з установленою
одиницею обладнання та містять власні дати початку і завершення гарантії.

Сервісний договір має записи покриття (`service_contract_coverages`). Один
запис визначає тип послуги, строк дії та область покриття:

- конкретне обладнання, якщо заповнено `equipment_id`;
- обладнання локації, якщо заповнено лише `location_id`;
- обладнання клієнта за договором, якщо обидва поля порожні.

Підстава визначається окремо для кожної позиції `protocol_equipment`:

1. чинна гарантія позиції договору постачання → `warranty`;
2. чинне сервісне покриття обладнання, локації та типу послуги → `contract`;
3. відсутнє покриття → `paid`.

Система зберігає розраховану (`calculated_coverage_type`) і фактично обрану
(`coverage_type`) підстави. Якщо користувач змінює розраховану підставу, поле
`coverage_override_reason` має бути обов’язковим.

```mermaid
erDiagram
  CONTRACTS ||--o{ CONTRACT_SPECIFICATIONS : contains
  CONTRACT_SPECIFICATIONS ||--o{ SUPPLY_CONTRACT_ITEMS : lists
  EQUIPMENT o|--o| SUPPLY_CONTRACT_ITEMS : supplied_as

  CONTRACTS ||--o{ SERVICE_CONTRACT_COVERAGES : defines
  CUSTOMER_LOCATIONS o|--o{ SERVICE_CONTRACT_COVERAGES : scopes
  EQUIPMENT o|--o{ SERVICE_CONTRACT_COVERAGES : scopes
  SERVICE_TYPES ||--o{ SERVICE_CONTRACT_COVERAGES : permits

  PROTOCOL_EQUIPMENT }o--o| CONTRACTS : covered_by
  PROTOCOL_EQUIPMENT }o--o| SUPPLY_CONTRACT_ITEMS : warranty_source
  PROTOCOL_EQUIPMENT }o--o| SERVICE_CONTRACT_COVERAGES : service_source
```
