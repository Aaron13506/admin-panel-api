-- CreateEnum
CREATE TYPE "userStatus" AS ENUM ('Active', 'Inactive');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "status" "userStatus" NOT NULL DEFAULT 'Active';
