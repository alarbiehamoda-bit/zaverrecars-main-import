ALTER TABLE `bookingEnquiries` ADD `couponCode` varchar(48);--> statement-breakpoint
ALTER TABLE `firstBookingCoupons` ADD `emailNormalized` varchar(320);--> statement-breakpoint
ALTER TABLE `firstBookingCoupons` ADD `status` enum('issued','redeemed','void') DEFAULT 'issued' NOT NULL;--> statement-breakpoint
ALTER TABLE `firstBookingCoupons` ADD `usedAt` timestamp;--> statement-breakpoint
ALTER TABLE `firstBookingCoupons` ADD `usedBookingId` int;--> statement-breakpoint
CREATE INDEX `firstBookingCoupons_email_idx` ON `firstBookingCoupons` (`emailNormalized`);