CREATE TABLE IF NOT EXISTS service_requests (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  customer_id BIGINT UNSIGNED NOT NULL,
  location_id BIGINT UNSIGNED NOT NULL,
  authorized_person_id BIGINT UNSIGNED NULL,
  service_type_id BIGINT UNSIGNED NOT NULL,
  requested_at DATETIME NOT NULL,
  source VARCHAR(30) NOT NULL DEFAULT 'phone',
  category VARCHAR(30) NOT NULL,
  failure_description TEXT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'new',
  created_by_employee_id BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_requests_customer_id (customer_id),
  KEY idx_requests_location_id (location_id),
  KEY idx_requests_authorized_person_id (authorized_person_id),
  KEY idx_requests_service_type_id (service_type_id),
  KEY idx_requests_requested_at (requested_at),
  KEY idx_requests_status (status),
  CONSTRAINT fk_requests_customer
    FOREIGN KEY (customer_id)
    REFERENCES customers(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_requests_location
    FOREIGN KEY (location_id)
    REFERENCES customer_locations(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_requests_authorized_person
    FOREIGN KEY (authorized_person_id)
    REFERENCES authorized_people(id)
    ON UPDATE CASCADE
    ON DELETE SET NULL,
  CONSTRAINT fk_requests_service_type
    FOREIGN KEY (service_type_id)
    REFERENCES service_types(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_requests_created_by
    FOREIGN KEY (created_by_employee_id)
    REFERENCES employees(id)
    ON UPDATE CASCADE
    ON DELETE SET NULL
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS service_protocols (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  request_id BIGINT UNSIGNED NOT NULL,
  contract_id BIGINT UNSIGNED NULL,
  service_type_id BIGINT UNSIGNED NOT NULL,
  protocol_number VARCHAR(100) NULL,
  protocol_date DATE NULL,
  coverage_type VARCHAR(30) NOT NULL DEFAULT 'contract',
  work_mode VARCHAR(30) NOT NULL DEFAULT 'onsite',
  is_business_trip TINYINT(1) NOT NULL DEFAULT 0,
  work_started_at DATETIME NULL,
  work_finished_at DATETIME NULL,
  failure_description TEXT NULL,
  failure_cause TEXT NULL,
  work_description TEXT NULL,
  conclusion TEXT NULL,
  completion_status VARCHAR(30) NULL,
  equipment_state VARCHAR(30) NULL,
  customer_notes TEXT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'draft',
  created_by_employee_id BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_protocols_protocol_number (protocol_number),
  KEY idx_protocols_request_id (request_id),
  KEY idx_protocols_contract_id (contract_id),
  KEY idx_protocols_service_type_id (service_type_id),
  KEY idx_protocols_protocol_date (protocol_date),
  KEY idx_protocols_status (status),
  CONSTRAINT fk_protocols_request
    FOREIGN KEY (request_id)
    REFERENCES service_requests(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_protocols_contract
    FOREIGN KEY (contract_id)
    REFERENCES contracts(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_protocols_service_type
    FOREIGN KEY (service_type_id)
    REFERENCES service_types(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_protocols_created_by
    FOREIGN KEY (created_by_employee_id)
    REFERENCES employees(id)
    ON UPDATE CASCADE
    ON DELETE SET NULL
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS service_visits (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  request_id BIGINT UNSIGNED NOT NULL,
  protocol_id BIGINT UNSIGNED NULL,
  work_mode VARCHAR(30) NOT NULL DEFAULT 'onsite',
  is_business_trip TINYINT(1) NOT NULL DEFAULT 0,
  transport_type VARCHAR(30) NULL,
  departed_at DATETIME NULL,
  arrived_at DATETIME NULL,
  travel_time_minutes INT UNSIGNED NULL,
  mileage_km DECIMAL(10,2) NULL,
  notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_visits_request_id (request_id),
  KEY idx_visits_protocol_id (protocol_id),
  CONSTRAINT fk_visits_request
    FOREIGN KEY (request_id)
    REFERENCES service_requests(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_visits_protocol
    FOREIGN KEY (protocol_id)
    REFERENCES service_protocols(id)
    ON UPDATE CASCADE
    ON DELETE SET NULL
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS protocol_executors (
  protocol_id BIGINT UNSIGNED NOT NULL,
  employee_id BIGINT UNSIGNED NOT NULL,
  role VARCHAR(30) NOT NULL DEFAULT 'engineer',
  is_signatory TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (protocol_id, employee_id),
  KEY idx_protocol_executors_employee_id (employee_id),
  CONSTRAINT fk_protocol_executors_protocol
    FOREIGN KEY (protocol_id)
    REFERENCES service_protocols(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_protocol_executors_employee
    FOREIGN KEY (employee_id)
    REFERENCES employees(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS protocol_equipment (
  protocol_id BIGINT UNSIGNED NOT NULL,
  equipment_id BIGINT UNSIGNED NOT NULL,
  serviced_quantity DECIMAL(12,3) NOT NULL DEFAULT 1,
  issue_description TEXT NULL,
  result TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (protocol_id, equipment_id),
  KEY idx_protocol_equipment_equipment_id (equipment_id),
  CONSTRAINT fk_protocol_equipment_protocol
    FOREIGN KEY (protocol_id)
    REFERENCES service_protocols(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_protocol_equipment_equipment
    FOREIGN KEY (equipment_id)
    REFERENCES equipment(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS protocol_faulty_parts (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  protocol_id BIGINT UNSIGNED NOT NULL,
  material_id BIGINT UNSIGNED NULL,
  custom_name VARCHAR(255) NULL,
  quantity DECIMAL(12,3) NOT NULL DEFAULT 1,
  unit VARCHAR(30) NOT NULL DEFAULT 'pcs',
  notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_faulty_parts_protocol_id (protocol_id),
  KEY idx_faulty_parts_material_id (material_id),
  CONSTRAINT fk_faulty_parts_protocol
    FOREIGN KEY (protocol_id)
    REFERENCES service_protocols(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_faulty_parts_material
    FOREIGN KEY (material_id)
    REFERENCES materials(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS protocol_materials (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  protocol_id BIGINT UNSIGNED NOT NULL,
  material_id BIGINT UNSIGNED NULL,
  custom_name VARCHAR(255) NULL,
  quantity DECIMAL(12,3) NOT NULL,
  unit VARCHAR(30) NOT NULL DEFAULT 'pcs',
  notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_protocol_materials_protocol_id (protocol_id),
  KEY idx_protocol_materials_material_id (material_id),
  CONSTRAINT fk_protocol_materials_protocol
    FOREIGN KEY (protocol_id)
    REFERENCES service_protocols(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_protocol_materials_material
    FOREIGN KEY (material_id)
    REFERENCES materials(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS protocol_operations (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  protocol_id BIGINT UNSIGNED NOT NULL,
  operation_id BIGINT UNSIGNED NULL,
  custom_name VARCHAR(255) NULL,
  duration_hours DECIMAL(8,2) NOT NULL,
  performer_count INT UNSIGNED NOT NULL DEFAULT 1,
  notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_protocol_operations_protocol_id (protocol_id),
  KEY idx_protocol_operations_operation_id (operation_id),
  CONSTRAINT fk_protocol_operations_protocol
    FOREIGN KEY (protocol_id)
    REFERENCES service_protocols(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_protocol_operations_operation
    FOREIGN KEY (operation_id)
    REFERENCES operations(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS generated_documents (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  protocol_id BIGINT UNSIGNED NOT NULL,
  document_type VARCHAR(30) NOT NULL,
  provider VARCHAR(30) NOT NULL DEFAULT 'google_drive',
  external_id VARCHAR(255) NULL,
  url VARCHAR(1000) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_generated_documents_protocol_id (protocol_id),
  CONSTRAINT fk_generated_documents_protocol
    FOREIGN KEY (protocol_id)
    REFERENCES service_protocols(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
