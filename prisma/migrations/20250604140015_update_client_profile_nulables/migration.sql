-- AlterTable
ALTER TABLE "ClientProfile" ALTER COLUMN "balance_link" DROP NOT NULL,
ALTER COLUMN "credit_link" DROP NOT NULL,
ALTER COLUMN "debit_link" DROP NOT NULL,
ALTER COLUMN "achievement_format" SET DEFAULT 'DECIMAL';
