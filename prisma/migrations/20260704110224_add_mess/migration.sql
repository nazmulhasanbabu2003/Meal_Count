/*
  Warnings:

  - Added the required column `mess_id` to the `months` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `months` ADD COLUMN `mess_id` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `users` ADD COLUMN `mess_id` VARCHAR(191) NULL;

-- CreateTable
CREATE TABLE `messes` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `messes_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `months_mess_id_idx` ON `months`(`mess_id`);

-- AddForeignKey
ALTER TABLE `users` ADD CONSTRAINT `users_mess_id_fkey` FOREIGN KEY (`mess_id`) REFERENCES `messes`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `months` ADD CONSTRAINT `months_mess_id_fkey` FOREIGN KEY (`mess_id`) REFERENCES `messes`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
