/*
  Warnings:

  - A unique constraint covering the columns `[uid]` on the table `BetType` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[uid]` on the table `BetTypeTemplate` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "BetType" ADD COLUMN     "uid" UUID;

-- AlterTable
ALTER TABLE "BetTypeTemplate" ADD COLUMN     "uid" UUID;

-- CreateIndex
CREATE UNIQUE INDEX "BetType_uid_key" ON "BetType"("uid");

-- CreateIndex
CREATE UNIQUE INDEX "BetTypeTemplate_uid_key" ON "BetTypeTemplate"("uid");
