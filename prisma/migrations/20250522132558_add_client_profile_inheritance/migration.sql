-- AlterTable
ALTER TABLE "ClientProfile" ADD COLUMN     "inherits_from_id" INTEGER;

-- CreateIndex
CREATE INDEX "ClientProfile_inherits_from_id_idx" ON "ClientProfile"("inherits_from_id");

-- AddForeignKey
ALTER TABLE "ClientProfile" ADD CONSTRAINT "ClientProfile_inherits_from_id_fkey" FOREIGN KEY ("inherits_from_id") REFERENCES "Client"("id") ON DELETE SET NULL ON UPDATE CASCADE;
