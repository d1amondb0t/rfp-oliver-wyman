CREATE TABLE `leg_prices` (
	`id` integer PRIMARY KEY NOT NULL,
	`lane_id` integer NOT NULL,
	`position` integer NOT NULL,
	`message_id` integer NOT NULL,
	`price_per_ton` real NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`lane_id`) REFERENCES `lanes`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`message_id`) REFERENCES `messages`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "leg_prices_positive" CHECK("leg_prices"."price_per_ton" > 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `leg_prices_lane_position_message` ON `leg_prices` (`lane_id`,`position`,`message_id`);--> statement-breakpoint
CREATE TABLE `quotes` (
	`id` integer PRIMARY KEY NOT NULL,
	`rfp_id` integer NOT NULL,
	`subject` text NOT NULL,
	`body` text NOT NULL,
	`total_price` real NOT NULL,
	`sent_message_id` integer,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`rfp_id`) REFERENCES `rfps`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`sent_message_id`) REFERENCES `messages`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "quotes_total_positive" CHECK("quotes"."total_price" > 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `quotes_rfp_id_unique` ON `quotes` (`rfp_id`);