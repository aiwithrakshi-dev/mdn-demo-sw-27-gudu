CREATE TABLE `alerts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orgId` int NOT NULL,
	`deviceId` int,
	`severity` enum('info','warn','danger') NOT NULL,
	`code` varchar(48) NOT NULL,
	`message` varchar(260) NOT NULL,
	`acknowledgedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `alerts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `applied_updates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`boxId` int NOT NULL,
	`version` varchar(32) NOT NULL,
	`previousVersion` varchar(32) NOT NULL,
	`manifestHash` varchar(64) NOT NULL,
	`keyId` varchar(48) NOT NULL,
	`method` enum('online','air_gapped_usb') NOT NULL,
	`result` enum('applied','rolled_back','refused') NOT NULL,
	`detail` text NOT NULL,
	`appliedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `applied_updates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `backups` (
	`id` int AUTO_INCREMENT NOT NULL,
	`boxId` int NOT NULL,
	`filename` varchar(180) NOT NULL,
	`sizeBytes` int NOT NULL,
	`sha256` varchar(64) NOT NULL,
	`encryptedPayload` longtext,
	`status` enum('verified','restored','failed') NOT NULL DEFAULT 'verified',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `backups_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `box_audit` (
	`id` int AUTO_INCREMENT NOT NULL,
	`boxId` int NOT NULL,
	`actorId` int,
	`actorEmail` varchar(180) NOT NULL,
	`action` varchar(80) NOT NULL,
	`target` varchar(200) NOT NULL,
	`detail` json,
	`prevHash` varchar(64) NOT NULL,
	`hash` varchar(64) NOT NULL,
	`createdAtIso` varchar(40) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `box_audit_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `box_sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`boxId` int NOT NULL,
	`userId` int NOT NULL,
	`tokenHash` varchar(64) NOT NULL,
	`stepUpUntil` timestamp,
	`expiresAt` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `box_sessions_id` PRIMARY KEY(`id`),
	CONSTRAINT `box_sessions_tokenHash_unique` UNIQUE(`tokenHash`)
);
--> statement-breakpoint
CREATE TABLE `box_users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`boxId` int NOT NULL,
	`email` varchar(180) NOT NULL,
	`name` varchar(140) NOT NULL,
	`passwordHash` varchar(120) NOT NULL,
	`role` enum('box_admin','collection_manager','member','auditor') NOT NULL,
	`department` varchar(80) NOT NULL,
	`failedAttempts` int NOT NULL DEFAULT 0,
	`lockedUntil` timestamp,
	`lastSignedIn` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `box_users_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `boxes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(64) NOT NULL,
	`serial` varchar(48) NOT NULL,
	`orgName` varchar(180) NOT NULL,
	`siteName` varchar(140) NOT NULL,
	`mode` enum('connected','air_gapped') NOT NULL,
	`version` varchar(32) NOT NULL,
	`answerMode` enum('local','standin','extractive') NOT NULL DEFAULT 'standin',
	`telemetryEnabled` boolean NOT NULL DEFAULT true,
	`storeQuestionTextInAudit` boolean NOT NULL DEFAULT true,
	`standingNotice` text,
	`licenceJson` text NOT NULL,
	`privateKeyEncrypted` text NOT NULL,
	`publicKeyPem` text NOT NULL,
	`settings` json NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `boxes_id` PRIMARY KEY(`id`),
	CONSTRAINT `boxes_slug_unique` UNIQUE(`slug`),
	CONSTRAINT `boxes_serial_unique` UNIQUE(`serial`)
);
--> statement-breakpoint
CREATE TABLE `chats` (
	`id` int AUTO_INCREMENT NOT NULL,
	`boxId` int NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(240) NOT NULL,
	`language` varchar(16) NOT NULL DEFAULT 'en',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `chats_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `chunks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`boxId` int NOT NULL,
	`collectionId` int NOT NULL,
	`documentId` int NOT NULL,
	`pageFrom` int NOT NULL DEFAULT 1,
	`pageTo` int NOT NULL DEFAULT 1,
	`headingPath` varchar(260) NOT NULL,
	`text` text NOT NULL,
	`language` varchar(16) NOT NULL DEFAULT 'en',
	`tokens` int NOT NULL DEFAULT 120,
	`embedding` json NOT NULL,
	CONSTRAINT `chunks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `collection_grants` (
	`id` int AUTO_INCREMENT NOT NULL,
	`boxId` int NOT NULL,
	`collectionId` int NOT NULL,
	`groupId` int NOT NULL,
	`level` enum('reader','editor','manager') NOT NULL,
	CONSTRAINT `collection_grants_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `collections` (
	`id` int AUTO_INCREMENT NOT NULL,
	`boxId` int NOT NULL,
	`slug` varchar(80) NOT NULL,
	`name` varchar(140) NOT NULL,
	`description` text NOT NULL,
	`languages` json NOT NULL,
	`retentionDays` int NOT NULL DEFAULT 2555,
	`legalHold` boolean NOT NULL DEFAULT false,
	`restricted` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `collections_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `console_audit_log` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orgId` int,
	`actorEmail` varchar(180) NOT NULL,
	`action` varchar(80) NOT NULL,
	`target` varchar(160) NOT NULL,
	`detail` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `console_audit_log_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `console_sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`tokenHash` varchar(64) NOT NULL,
	`stepUpUntil` timestamp,
	`expiresAt` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `console_sessions_id` PRIMARY KEY(`id`),
	CONSTRAINT `console_sessions_tokenHash_unique` UNIQUE(`tokenHash`)
);
--> statement-breakpoint
CREATE TABLE `console_users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orgId` int,
	`email` varchar(180) NOT NULL,
	`name` varchar(140) NOT NULL,
	`passwordHash` varchar(120) NOT NULL,
	`role` enum('gudu_admin','gudu_support','customer_it_admin','customer_viewer') NOT NULL,
	`failedAttempts` int NOT NULL DEFAULT 0,
	`lockedUntil` timestamp,
	`lastSignedIn` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `console_users_id` PRIMARY KEY(`id`),
	CONSTRAINT `console_users_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `devices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orgId` int NOT NULL,
	`siteId` int NOT NULL,
	`serial` varchar(48) NOT NULL,
	`label` varchar(140) NOT NULL,
	`boxSlug` varchar(64),
	`hardwareSizeCode` varchar(32) NOT NULL,
	`mode` enum('connected','air_gapped') NOT NULL,
	`publicKeyPem` text NOT NULL,
	`version` varchar(32) NOT NULL,
	`ring` enum('internal','canary','general') NOT NULL DEFAULT 'general',
	`healthState` enum('healthy','degraded','silent','air_gapped') NOT NULL,
	`lastSeenAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `devices_id` PRIMARY KEY(`id`),
	CONSTRAINT `devices_serial_unique` UNIQUE(`serial`)
);
--> statement-breakpoint
CREATE TABLE `documents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`boxId` int NOT NULL,
	`collectionId` int NOT NULL,
	`title` varchar(320) NOT NULL,
	`filename` varchar(260) NOT NULL,
	`mime` varchar(100) NOT NULL,
	`language` varchar(16) NOT NULL DEFAULT 'en',
	`pages` int NOT NULL DEFAULT 1,
	`sha256` varchar(64) NOT NULL,
	`version` int NOT NULL DEFAULT 1,
	`supersedesId` int,
	`isLatest` boolean NOT NULL DEFAULT true,
	`ocrApplied` boolean NOT NULL DEFAULT false,
	`status` enum('queued','parsing','ocr','embedding','ready','failed') NOT NULL DEFAULT 'ready',
	`error` text,
	`uploadedByEmail` varchar(180) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `documents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `group_members` (
	`id` int AUTO_INCREMENT NOT NULL,
	`boxId` int NOT NULL,
	`groupId` int NOT NULL,
	`userId` int NOT NULL,
	CONSTRAINT `group_members_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `groups` (
	`id` int AUTO_INCREMENT NOT NULL,
	`boxId` int NOT NULL,
	`name` varchar(120) NOT NULL,
	`description` varchar(240) NOT NULL,
	CONSTRAINT `groups_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `hardware_sizes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(32) NOT NULL,
	`name` varchar(120) NOT NULL,
	`cpuSpec` varchar(120) NOT NULL,
	`ramGb` int NOT NULL,
	`gpuSpec` varchar(140) NOT NULL,
	`vramGb` int NOT NULL,
	`storageSpec` varchar(120) NOT NULL,
	`recommendedSeats` varchar(64) NOT NULL,
	`notes` text NOT NULL,
	CONSTRAINT `hardware_sizes_id` PRIMARY KEY(`id`),
	CONSTRAINT `hardware_sizes_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `heartbeats` (
	`id` int AUTO_INCREMENT NOT NULL,
	`deviceId` int NOT NULL,
	`orgId` int NOT NULL,
	`source` enum('online','status_file') NOT NULL,
	`payload` json NOT NULL,
	`signature` text NOT NULL,
	`receivedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `heartbeats_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `install_codes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`deviceId` int NOT NULL,
	`releaseId` int NOT NULL,
	`codeDisplay` varchar(32) NOT NULL,
	`codeHash` varchar(64) NOT NULL,
	`expiresAt` timestamp NOT NULL,
	`usedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `install_codes_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `installed_models` (
	`id` int AUTO_INCREMENT NOT NULL,
	`boxId` int NOT NULL,
	`slug` varchar(64) NOT NULL,
	`name` varchar(120) NOT NULL,
	`role` enum('chat','embedding') NOT NULL,
	`licenceName` varchar(120) NOT NULL,
	`licenceAcceptedAt` timestamp,
	`endpoint` varchar(240) NOT NULL,
	`status` enum('active','standby','unaccepted') NOT NULL DEFAULT 'standby',
	CONSTRAINT `installed_models_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `invites` (
	`id` int AUTO_INCREMENT NOT NULL,
	`scope` enum('console','box') NOT NULL,
	`orgId` int,
	`boxId` int,
	`email` varchar(180) NOT NULL,
	`role` varchar(48) NOT NULL,
	`tokenHash` varchar(64) NOT NULL,
	`expiresAt` timestamp NOT NULL,
	`usedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `invites_id` PRIMARY KEY(`id`),
	CONSTRAINT `invites_tokenHash_unique` UNIQUE(`tokenHash`)
);
--> statement-breakpoint
CREATE TABLE `licences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`licenceId` varchar(48) NOT NULL,
	`orgId` int NOT NULL,
	`deviceId` int NOT NULL,
	`tier` enum('branch','institution','enterprise') NOT NULL,
	`seats` int NOT NULL,
	`features` json NOT NULL,
	`validFrom` timestamp NOT NULL,
	`validUntil` timestamp NOT NULL,
	`keyId` varchar(48) NOT NULL,
	`signedFile` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `licences_id` PRIMARY KEY(`id`),
	CONSTRAINT `licences_licenceId_unique` UNIQUE(`licenceId`)
);
--> statement-breakpoint
CREATE TABLE `messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`boxId` int NOT NULL,
	`chatId` int NOT NULL,
	`role` enum('user','assistant') NOT NULL,
	`content` longtext NOT NULL,
	`citations` json,
	`answerMode` enum('local','standin','extractive'),
	`modelName` varchar(120),
	`notFound` boolean NOT NULL DEFAULT false,
	`latencyMs` int,
	`feedback` enum('up','down'),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `model_catalog` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(64) NOT NULL,
	`name` varchar(120) NOT NULL,
	`maker` varchar(100) NOT NULL,
	`role` enum('chat','embedding') NOT NULL,
	`paramsLabel` varchar(48) NOT NULL,
	`licenceName` varchar(120) NOT NULL,
	`licenceUrl` varchar(255) NOT NULL,
	`languages` json NOT NULL,
	`contextLength` int NOT NULL,
	`minVramGb` int NOT NULL,
	`servingNotes` text NOT NULL,
	CONSTRAINT `model_catalog_id` PRIMARY KEY(`id`),
	CONSTRAINT `model_catalog_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `orgs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(64) NOT NULL,
	`name` varchar(180) NOT NULL,
	`sector` varchar(80) NOT NULL,
	`city` varchar(80) NOT NULL,
	`contactName` varchar(120) NOT NULL,
	`contactEmail` varchar(180) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `orgs_id` PRIMARY KEY(`id`),
	CONSTRAINT `orgs_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `outbox` (
	`id` int AUTO_INCREMENT NOT NULL,
	`toEmail` varchar(180) NOT NULL,
	`subject` varchar(220) NOT NULL,
	`bodyText` text NOT NULL,
	`actionLink` varchar(320),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `outbox_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `password_resets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`scope` enum('console','box') NOT NULL,
	`boxId` int,
	`email` varchar(180) NOT NULL,
	`tokenHash` varchar(64) NOT NULL,
	`expiresAt` timestamp NOT NULL,
	`usedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `password_resets_id` PRIMARY KEY(`id`),
	CONSTRAINT `password_resets_tokenHash_unique` UNIQUE(`tokenHash`)
);
--> statement-breakpoint
CREATE TABLE `prompt_templates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`boxId` int NOT NULL,
	`name` varchar(120) NOT NULL,
	`collectionSlug` varchar(80),
	`promptText` text NOT NULL,
	`language` varchar(16) NOT NULL DEFAULT 'en',
	CONSTRAINT `prompt_templates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `releases` (
	`id` int AUTO_INCREMENT NOT NULL,
	`version` varchar(32) NOT NULL,
	`minFromVersion` varchar(32) NOT NULL,
	`notesMd` text NOT NULL,
	`manifest` json NOT NULL,
	`signature` text NOT NULL,
	`keyId` varchar(48) NOT NULL,
	`sizeBytes` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `releases_id` PRIMARY KEY(`id`),
	CONSTRAINT `releases_version_unique` UNIQUE(`version`)
);
--> statement-breakpoint
CREATE TABLE `rollout_targets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`rolloutId` int NOT NULL,
	`deviceId` int NOT NULL,
	`orgId` int NOT NULL,
	`windowStart` timestamp,
	`windowEnd` timestamp,
	`approvedByEmail` varchar(180),
	`status` enum('pending_approval','approved','applying','applied','failed','rolled_back') NOT NULL DEFAULT 'pending_approval',
	`resultMessage` text,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `rollout_targets_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `rollouts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`releaseId` int NOT NULL,
	`ring` enum('internal','canary','general') NOT NULL,
	`status` enum('active','paused','completed','aborted') NOT NULL DEFAULT 'active',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `rollouts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `signing_keys` (
	`id` int AUTO_INCREMENT NOT NULL,
	`keyId` varchar(48) NOT NULL,
	`purpose` enum('release','licence') NOT NULL,
	`publicKeyPem` text NOT NULL,
	`encryptedPrivateKey` text NOT NULL,
	`status` enum('active','rotated','revoked') NOT NULL DEFAULT 'active',
	`rotatedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `signing_keys_id` PRIMARY KEY(`id`),
	CONSTRAINT `signing_keys_keyId_unique` UNIQUE(`keyId`)
);
--> statement-breakpoint
CREATE TABLE `sites` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orgId` int NOT NULL,
	`name` varchar(160) NOT NULL,
	`city` varchar(80) NOT NULL,
	`connectivity` enum('connected','air_gapped') NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `sites_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `telemetry_log` (
	`id` int AUTO_INCREMENT NOT NULL,
	`boxId` int NOT NULL,
	`payload` json NOT NULL,
	`signature` text NOT NULL,
	`status` enum('sent','exported_status_file','blocked') NOT NULL,
	`sentAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `telemetry_log_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `tickets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orgId` int NOT NULL,
	`deviceId` int,
	`title` varchar(200) NOT NULL,
	`description` text NOT NULL,
	`status` enum('open','in_progress','resolved') NOT NULL DEFAULT 'open',
	`priority` enum('low','normal','high') NOT NULL DEFAULT 'normal',
	`createdByEmail` varchar(180) NOT NULL,
	`diagnosticPayload` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `tickets_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `videos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`slug` varchar(64) NOT NULL,
	`kind` enum('product_film','chapter_clip') NOT NULL,
	`chapterNumber` int,
	`title` varchar(180) NOT NULL,
	`durationSec` int NOT NULL,
	`mp4Url` varchar(320) NOT NULL,
	`mp4720Url` varchar(320),
	`webmUrl` varchar(320),
	`posterUrl` varchar(320),
	`captionsVtt` text,
	`chaptersJson` json,
	`transcriptMd` longtext,
	`syncPassed` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `videos_id` PRIMARY KEY(`id`),
	CONSTRAINT `videos_slug_unique` UNIQUE(`slug`)
);
