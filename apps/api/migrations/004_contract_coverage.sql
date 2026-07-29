ALTER TABLE contracts
  ADD COLUMN contract_kind VARCHAR(30) NOT NULL DEFAULT 'service'
    AFTER title,
  ADD KEY idx_contracts_kind (contract_kind);

CREATE TABLE contract_specifications (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  contract_id BIGINT UNSIGNED NOT NULL,
  specification_number VARCHAR(100) NOT NULL,
  title VARCHAR(255) NULL,
  signed_at DATE NULL,
  valid_from DATE NULL,
  valid_until DATE NULL,
  document_url VARCHAR(1000) NULL,
  notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_contract_specification_number (
    contract_id,
    specification_number
  ),
  KEY idx_contract_specifications_contract_id (contract_id),
  CONSTRAINT fk_contract_specifications_contract
    FOREIGN KEY (contract_id)
    REFERENCES contracts(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

CREATE TABLE supply_contract_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  specification_id BIGINT UNSIGNED NOT NULL,
  equipment_id BIGINT UNSIGNED NULL,
  item_name VARCHAR(255) NOT NULL,
  model VARCHAR(255) NULL,
  serial_number VARCHAR(255) NULL,
  quantity DECIMAL(12,3) NOT NULL DEFAULT 1,
  supplied_at DATE NULL,
  warranty_starts_at DATE NULL,
  warranty_ends_at DATE NULL,
  notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_supply_items_equipment_id (equipment_id),
  KEY idx_supply_items_specification_id (specification_id),
  KEY idx_supply_items_warranty (
    warranty_starts_at,
    warranty_ends_at
  ),
  KEY idx_supply_items_serial_number (serial_number),
  CONSTRAINT fk_supply_items_specification
    FOREIGN KEY (specification_id)
    REFERENCES contract_specifications(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_supply_items_equipment
    FOREIGN KEY (equipment_id)
    REFERENCES equipment(id)
    ON UPDATE CASCADE
    ON DELETE SET NULL
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

CREATE TABLE service_contract_coverages (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  contract_id BIGINT UNSIGNED NOT NULL,
  location_id BIGINT UNSIGNED NULL,
  equipment_id BIGINT UNSIGNED NULL,
  service_type_id BIGINT UNSIGNED NOT NULL,
  valid_from DATE NOT NULL,
  valid_until DATE NULL,
  notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_service_coverages_contract_id (contract_id),
  KEY idx_service_coverages_location_id (location_id),
  KEY idx_service_coverages_equipment_id (equipment_id),
  KEY idx_service_coverages_service_type_id (service_type_id),
  KEY idx_service_coverages_validity (valid_from, valid_until),
  CONSTRAINT fk_service_coverages_contract
    FOREIGN KEY (contract_id)
    REFERENCES contracts(id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_service_coverages_location
    FOREIGN KEY (location_id)
    REFERENCES customer_locations(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_service_coverages_equipment
    FOREIGN KEY (equipment_id)
    REFERENCES equipment(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_service_coverages_service_type
    FOREIGN KEY (service_type_id)
    REFERENCES service_types(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

ALTER TABLE service_requests
  DROP COLUMN category;

ALTER TABLE service_protocols
  MODIFY COLUMN work_started_at DATE NULL,
  MODIFY COLUMN work_finished_at DATE NULL;

ALTER TABLE protocol_equipment
  ADD COLUMN calculated_coverage_type VARCHAR(30) NULL
    AFTER result,
  ADD COLUMN coverage_type VARCHAR(30) NULL
    AFTER calculated_coverage_type,
  ADD COLUMN source_contract_id BIGINT UNSIGNED NULL
    AFTER coverage_type,
  ADD COLUMN supply_contract_item_id BIGINT UNSIGNED NULL
    AFTER source_contract_id,
  ADD COLUMN service_coverage_id BIGINT UNSIGNED NULL
    AFTER supply_contract_item_id,
  ADD COLUMN coverage_override_reason TEXT NULL
    AFTER service_coverage_id,
  ADD KEY idx_protocol_equipment_contract_id (source_contract_id),
  ADD KEY idx_protocol_equipment_supply_item_id (supply_contract_item_id),
  ADD KEY idx_protocol_equipment_service_coverage_id (service_coverage_id),
  ADD CONSTRAINT fk_protocol_equipment_contract
    FOREIGN KEY (source_contract_id)
    REFERENCES contracts(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  ADD CONSTRAINT fk_protocol_equipment_supply_item
    FOREIGN KEY (supply_contract_item_id)
    REFERENCES supply_contract_items(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  ADD CONSTRAINT fk_protocol_equipment_service_coverage
    FOREIGN KEY (service_coverage_id)
    REFERENCES service_contract_coverages(id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT;
