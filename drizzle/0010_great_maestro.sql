CREATE TABLE `adminNotifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(160) NOT NULL,
	`content` text NOT NULL,
	`type` enum('lead','coupon','system','custom') NOT NULL DEFAULT 'system',
	`priority` enum('low','normal','high') NOT NULL DEFAULT 'normal',
	`actionUrl` varchar(512),
	`isRead` boolean NOT NULL DEFAULT false,
	`readAt` timestamp,
	`createdByUserId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `adminNotifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `adminNotifications_read_created_idx` ON `adminNotifications` (`isRead`,`createdAt`);