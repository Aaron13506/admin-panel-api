/*
  Warnings:

  - A unique constraint covering the columns `[temporaryBet_id]` on the table `Bet` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Bet" ADD COLUMN     "temporaryBet_id" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "Bet_temporaryBet_id_key" ON "Bet"("temporaryBet_id");

-- AddForeignKey
ALTER TABLE "Bet" ADD CONSTRAINT "Bet_temporaryBet_id_fkey" FOREIGN KEY ("temporaryBet_id") REFERENCES "TemporaryBet"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
