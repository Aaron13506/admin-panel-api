-- CreateEnum
CREATE TYPE "AchievementsFormat" AS ENUM ('DECIMAL', 'AMERICAN');

-- AlterTable
ALTER TABLE "Currency" ADD COLUMN     "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP;

-- CreateTable
CREATE TABLE "Client" (
    "id" SERIAL NOT NULL,
    "uid" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "status" BOOLEAN DEFAULT true,
    "token" VARCHAR(100) NOT NULL,
    "timezone" VARCHAR(50) NOT NULL DEFAULT 'UTC',
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Client_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClientProfile" (
    "id" SERIAL NOT NULL,
    "uid" UUID NOT NULL,
    "client_id" INTEGER NOT NULL,
    "validate_link" VARCHAR(255) NOT NULL,
    "balance_link" VARCHAR(255) NOT NULL,
    "credit_link" VARCHAR(255) NOT NULL,
    "debit_link" VARCHAR(255) NOT NULL,
    "achievement_format" "AchievementsFormat" NOT NULL,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClientProfile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Client_uid_key" ON "Client"("uid");

-- CreateIndex
CREATE UNIQUE INDEX "ClientProfile_uid_key" ON "ClientProfile"("uid");

-- CreateIndex
CREATE UNIQUE INDEX "ClientProfile_client_id_key" ON "ClientProfile"("client_id");

-- AddForeignKey
ALTER TABLE "ClientProfile" ADD CONSTRAINT "ClientProfile_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "Client"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
