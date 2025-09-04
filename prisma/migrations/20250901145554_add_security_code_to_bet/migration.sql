/*
  Warnings:

  - A unique constraint covering the columns `[security_code]` on the table `Bet` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Bet" ADD COLUMN     "security_code" VARCHAR(10);

-- CreateIndex
CREATE UNIQUE INDEX "Bet_security_code_key" ON "Bet"("security_code");
