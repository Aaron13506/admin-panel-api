-- AlterTable
ALTER TABLE "TemporaryBet" ADD COLUMN     "userClient_id" INTEGER;

-- AddForeignKey
ALTER TABLE "TemporaryBet" ADD CONSTRAINT "TemporaryBet_userClient_id_fkey" FOREIGN KEY ("userClient_id") REFERENCES "ClientUser"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
