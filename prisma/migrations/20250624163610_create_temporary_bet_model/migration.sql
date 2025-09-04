-- CreateTable
CREATE TABLE "TemporaryBet" (
    "id" SERIAL NOT NULL,
    "uid" UUID NOT NULL,
    "confirmation_code" VARCHAR(50) NOT NULL,
    "type" VARCHAR(255) NOT NULL,
    "details" JSONB NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "confirmed_at" TIMESTAMPTZ(6),

    CONSTRAINT "TemporaryBet_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TemporaryBet_uid_key" ON "TemporaryBet"("uid");

-- CreateIndex
CREATE UNIQUE INDEX "TemporaryBet_confirmation_code_key" ON "TemporaryBet"("confirmation_code");
