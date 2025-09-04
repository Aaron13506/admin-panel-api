-- AlterTable
ALTER TABLE "Bet" ADD COLUMN     "user_info" VARCHAR(255),
ALTER COLUMN "userClient_id" DROP NOT NULL;

-- AlterTable
ALTER TABLE "TemporaryBet" ADD COLUMN     "user_info" VARCHAR(255);
