CREATE TABLE `lane_prices` (
	`id` integer PRIMARY KEY NOT NULL,
	`lane_id` integer NOT NULL,
	`message_id` integer NOT NULL,
	`price_per_ton` real NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`lane_id`) REFERENCES `lanes`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`message_id`) REFERENCES `messages`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "lane_prices_positive" CHECK("lane_prices"."price_per_ton" > 0)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `lane_prices_lane_message` ON `lane_prices` (`lane_id`,`message_id`);--> statement-breakpoint
CREATE TABLE `messages` (
	`id` integer PRIMARY KEY NOT NULL,
	`rfp_id` integer NOT NULL,
	`direction` text NOT NULL,
	`counterparty` text NOT NULL,
	`subject` text NOT NULL,
	`body` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`rfp_id`) REFERENCES `rfps`(`id`) ON UPDATE no action ON DELETE no action
);
