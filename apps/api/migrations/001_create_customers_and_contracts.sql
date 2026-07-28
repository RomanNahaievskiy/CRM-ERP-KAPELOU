CREATE TABLE IF NOT EXISTS customers (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  short_name VARCHAR(255) NOT NULL,
  legal_name VARCHAR(255) NULL,
  official_name VARCHAR(255) NULL,
  tax_number VARCHAR(32) NULL,
  email VARCHAR(255) NULL,
  phone VARCHAR(50) NULL,
  notes TEXT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_customers_short_name (short_name),
  KEY idx_customers_tax_number (tax_number),
  KEY idx_customers_is_active (is_active)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS customer_locations (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  customer_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(255) NULL,
  address VARCHAR(500) NOT NULL,
  city VARCHAR(150) NULL,
  postal_code VARCHAR(20) NULL,
  distance_km DECIMAL(10,2) NULL,
  default_travel_time_minutes INT UNSIGNED NULL,
  phone VARCHAR(50) NULL,
  latitude DECIMAL(10,7) NULL,
  longitude DECIMAL(10,7) NULL,
  notes TEXT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_customer_locations_customer_id (customer_id),
  KEY idx_customer_locations_is_active (is_active),
  CONSTRAINT fk_customer_locations_customer
    FOREIGN KEY (customer_id)
    REFERENCES customers(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS authorized_people (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  customer_id BIGINT UNSIGNED NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  position VARCHAR(255) NULL,
  phone VARCHAR(50) NULL,
  email VARCHAR(255) NULL,
  notes TEXT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_authorized_people_customer_id (customer_id),
  KEY idx_authorized_people_full_name (full_name),
  KEY idx_authorized_people_is_active (is_active),
  CONSTRAINT fk_authorized_people_customer
    FOREIGN KEY (customer_id)
    REFERENCES customers(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS location_authorized_people (
  location_id BIGINT UNSIGNED NOT NULL,
  authorized_person_id BIGINT UNSIGNED NOT NULL,
  is_primary TINYINT(1) NOT NULL DEFAULT 0,
  valid_from DATE NULL,
  valid_until DATE NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (location_id, authorized_person_id),
  KEY idx_location_people_person_id (authorized_person_id),
  CONSTRAINT fk_location_people_location
    FOREIGN KEY (location_id)
    REFERENCES customer_locations(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_location_people_person
    FOREIGN KEY (authorized_person_id)
    REFERENCES authorized_people(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS contracts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  customer_id BIGINT UNSIGNED NOT NULL,
  contract_number VARCHAR(100) NOT NULL,
  title VARCHAR(255) NULL,
  contract_type VARCHAR(100) NULL,
  signed_at DATE NULL,
  valid_from DATE NOT NULL,
  valid_until DATE NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'draft',
  auto_renewal TINYINT(1) NOT NULL DEFAULT 0,
  currency CHAR(3) NOT NULL DEFAULT 'UAH',
  contract_amount DECIMAL(15,2) NULL,
  document_url VARCHAR(1000) NULL,
  notes TEXT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_contracts_customer_number (
    customer_id,
    contract_number
  ),
  KEY idx_contracts_customer_id (customer_id),
  KEY idx_contracts_status (status),
  KEY idx_contracts_validity (valid_from, valid_until),
  KEY idx_contracts_is_active (is_active),
  CONSTRAINT fk_contracts_customer
    FOREIGN KEY (customer_id)
    REFERENCES customers(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS contract_locations (
  contract_id BIGINT UNSIGNED NOT NULL,
  location_id BIGINT UNSIGNED NOT NULL,
  valid_from DATE NULL,
  valid_until DATE NULL,
  notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (contract_id, location_id),
  KEY idx_contract_locations_location_id (location_id),
  KEY idx_contract_locations_validity (valid_from, valid_until),
  CONSTRAINT fk_contract_locations_contract
    FOREIGN KEY (contract_id)
    REFERENCES contracts(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_contract_locations_location
    FOREIGN KEY (location_id)
    REFERENCES customer_locations(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
