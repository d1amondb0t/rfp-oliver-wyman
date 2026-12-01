CREATE TABLE `llm_calls` (
	`id` integer PRIMARY KEY NOT NULL,
	`rfp_id` integer NOT NULL,
	`call_type` text NOT NULL,
	`system_prompt` text NOT NULL,
	`user_prompt` text NOT NULL,
	`output` text,
	`error` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`rfp_id`) REFERENCES `rfps`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "llm_calls_call_type" CHECK("llm_calls"."call_type" IN ('service_extraction', 'pricing_reply'))
);
