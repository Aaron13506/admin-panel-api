/*
  Warnings:

  - You are about to drop the column `sportsUids` on the `Client` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Client" DROP COLUMN "sportsUids";

-- AlterTable
ALTER TABLE "ClientProfile" ADD COLUMN     "sportsUids" JSONB;
