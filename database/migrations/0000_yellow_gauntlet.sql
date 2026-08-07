CREATE TABLE `contacts` (
	`id` int unsigned AUTO_INCREMENT NOT NULL,
	`organization_id` int unsigned NOT NULL,
	`location_id` int unsigned,
	`first_name` varchar(100) NOT NULL,
	`last_name` varchar(100) NOT NULL,
	`position` varchar(160),
	`email` varchar(254),
	`phone` varchar(32),
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
	`updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `contacts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `organization_locations` (
	`id` int unsigned AUTO_INCREMENT NOT NULL,
	`organization_id` int unsigned NOT NULL,
	`location_name` varchar(160) NOT NULL,
	`location_type` varchar(32) NOT NULL,
	`country_code` char(2) NOT NULL,
	`administrative_area_1` varchar(120),
	`administrative_area_2` varchar(120),
	`city` varchar(120) NOT NULL,
	`postal_code` varchar(20),
	`street_line_1` varchar(255) NOT NULL,
	`street_line_2` varchar(255),
	`latitude` decimal(10,7),
	`longitude` decimal(10,7),
	`is_active` boolean NOT NULL DEFAULT true,
	`created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
	`updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `organization_locations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `organization_roles` (
	`id` int unsigned AUTO_INCREMENT NOT NULL,
	`organization_id` int unsigned NOT NULL,
	`role_type` varchar(32) NOT NULL,
	`is_primary` boolean NOT NULL DEFAULT false,
	`created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `organization_roles_id` PRIMARY KEY(`id`),
	CONSTRAINT `organization_roles_organization_role_uq` UNIQUE(`organization_id`,`role_type`)
);
--> statement-breakpoint
CREATE TABLE `organizations` (
	`id` int unsigned AUTO_INCREMENT NOT NULL,
	`legal_name` varchar(255) NOT NULL,
	`display_name` varchar(160) NOT NULL,
	`registration_number` varchar(64),
	`vat_number` varchar(64),
	`country_code` char(2) NOT NULL,
	`default_currency` char(3) NOT NULL DEFAULT 'UAH',
	`default_language` varchar(10) NOT NULL DEFAULT 'uk',
	`status` varchar(32) NOT NULL DEFAULT 'active',
	`created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
	`updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `organizations_id` PRIMARY KEY(`id`),
	CONSTRAINT `organizations_country_registration_uq` UNIQUE(`country_code`,`registration_number`),
	CONSTRAINT `organizations_country_vat_uq` UNIQUE(`country_code`,`vat_number`)
);
--> statement-breakpoint
ALTER TABLE `contacts` ADD CONSTRAINT `contacts_organization_id_organizations_id_fk` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `contacts` ADD CONSTRAINT `contacts_location_id_organization_locations_id_fk` FOREIGN KEY (`location_id`) REFERENCES `organization_locations`(`id`) ON DELETE set null ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `organization_locations` ADD CONSTRAINT `organization_locations_organization_id_organizations_id_fk` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE `organization_roles` ADD CONSTRAINT `organization_roles_organization_id_organizations_id_fk` FOREIGN KEY (`organization_id`) REFERENCES `organizations`(`id`) ON DELETE restrict ON UPDATE cascade;--> statement-breakpoint
CREATE INDEX `contacts_organization_idx` ON `contacts` (`organization_id`);--> statement-breakpoint
CREATE INDEX `contacts_location_idx` ON `contacts` (`location_id`);--> statement-breakpoint
CREATE INDEX `contacts_email_idx` ON `contacts` (`email`);--> statement-breakpoint
CREATE INDEX `organization_locations_organization_idx` ON `organization_locations` (`organization_id`);--> statement-breakpoint
CREATE INDEX `organization_locations_city_idx` ON `organization_locations` (`city`);--> statement-breakpoint
CREATE INDEX `organization_roles_role_type_idx` ON `organization_roles` (`role_type`);--> statement-breakpoint
CREATE INDEX `organizations_display_name_idx` ON `organizations` (`display_name`);--> statement-breakpoint
CREATE INDEX `organizations_status_idx` ON `organizations` (`status`);