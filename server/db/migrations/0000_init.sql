CREATE TABLE `airports` (
	`code` text PRIMARY KEY NOT NULL,
	`name` text,
	CONSTRAINT "airports_code_iata" CHECK(length("airports"."code") = 3)
);
--> statement-breakpoint
CREATE TABLE `customers` (
	`id` integer PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `customers_email_unique` ON `customers` (`email`);--> statement-breakpoint
CREATE TABLE `flights` (
	`id` integer PRIMARY KEY NOT NULL,
	`origin` text NOT NULL,
	`destination` text NOT NULL,
	`transit_days` integer NOT NULL,
	`services` text NOT NULL,
	FOREIGN KEY (`origin`) REFERENCES `airports`(`code`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`destination`) REFERENCES `airports`(`code`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `flights_origin_destination` ON `flights` (`origin`,`destination`);--> statement-breakpoint
CREATE TABLE `lanes` (
	`id` integer PRIMARY KEY NOT NULL,
	`rfp_id` integer NOT NULL,
	`line_no` integer NOT NULL,
	`origin` text NOT NULL,
	`destination` text NOT NULL,
	`tons` real NOT NULL,
	`max_transit_days` integer NOT NULL,
	`request_text` text,
	`requirements` text,
	`route_status` text,
	`total_days` integer,
	FOREIGN KEY (`rfp_id`) REFERENCES `rfps`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`origin`) REFERENCES `airports`(`code`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`destination`) REFERENCES `airports`(`code`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "lanes_tons_positive" CHECK("lanes"."tons" > 0),
	CONSTRAINT "lanes_max_days_positive" CHECK("lanes"."max_transit_days" > 0),
	CONSTRAINT "lanes_distinct_airports" CHECK("lanes"."origin" <> "lanes"."destination")
);
--> statement-breakpoint
CREATE UNIQUE INDEX `lanes_rfp_line` ON `lanes` (`rfp_id`,`line_no`);--> statement-breakpoint
CREATE TABLE `rfp_statuses` (
	`code` text PRIMARY KEY NOT NULL,
	`label` text NOT NULL,
	`sort_order` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `rfps` (
	`id` integer PRIMARY KEY NOT NULL,
	`customer_id` integer NOT NULL,
	`status` text DEFAULT 'received' NOT NULL,
	`raw_email` text,
	`source_file` text,
	`received_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`status`) REFERENCES `rfp_statuses`(`code`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `route_legs` (
	`lane_id` integer NOT NULL,
	`position` integer NOT NULL,
	`origin` text NOT NULL,
	`destination` text NOT NULL,
	PRIMARY KEY(`lane_id`, `position`),
	FOREIGN KEY (`lane_id`) REFERENCES `lanes`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` integer PRIMARY KEY NOT NULL,
	`username` text NOT NULL,
	`password_hash` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_username_unique` ON `users` (`username`);