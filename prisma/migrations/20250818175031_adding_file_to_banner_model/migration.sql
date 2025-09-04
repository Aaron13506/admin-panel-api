-- AlterTable
ALTER TABLE "BannerByClient" ADD COLUMN     "fileId" INTEGER;

-- AddForeignKey
ALTER TABLE "BannerByClient" ADD CONSTRAINT "BannerByClient_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES "File"("id") ON DELETE SET NULL ON UPDATE CASCADE;
