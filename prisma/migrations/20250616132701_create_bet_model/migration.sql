-- CreateEnum
CREATE TYPE "betStatus" AS ENUM ('Pending', 'Won', 'Lost', 'Cancelled');

-- CreateTable
CREATE TABLE "Bet" (
    "id" SERIAL NOT NULL,
    "uid" UUID NOT NULL,
    "ticket_id" VARCHAR(50),
    "userClient_id" INTEGER NOT NULL,
    "type" VARCHAR(255) NOT NULL,
    "status" "betStatus" NOT NULL DEFAULT 'Pending',
    "details" JSONB,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Bet_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Bet_uid_key" ON "Bet"("uid");

-- CreateIndex
CREATE UNIQUE INDEX "Bet_ticket_id_key" ON "Bet"("ticket_id");

-- AddForeignKey
ALTER TABLE "Bet" ADD CONSTRAINT "Bet_userClient_id_fkey" FOREIGN KEY ("userClient_id") REFERENCES "ClientUser"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
