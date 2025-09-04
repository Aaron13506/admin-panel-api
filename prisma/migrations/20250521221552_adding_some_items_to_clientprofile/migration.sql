-- CreateEnum
CREATE TYPE "clientTypeEnum" AS ENUM ('Online', 'BoxOffice');

-- AlterTable
ALTER TABLE "ClientCurrency" ADD COLUMN     "main" BOOLEAN DEFAULT false;

-- AlterTable
ALTER TABLE "ClientProfile" ADD COLUMN     "type" "clientTypeEnum" NOT NULL DEFAULT 'Online';
