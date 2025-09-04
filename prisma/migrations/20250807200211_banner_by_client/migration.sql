-- CreateTable
CREATE TABLE "BannerByClient" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "coverImage" TEXT,
    "event" TEXT,
    "main" BOOLEAN NOT NULL DEFAULT false,
    "position" INTEGER,
    "size" TEXT,
    "clientProfileId" INTEGER NOT NULL,

    CONSTRAINT "BannerByClient_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "BannerByClient" ADD CONSTRAINT "BannerByClient_clientProfileId_fkey" FOREIGN KEY ("clientProfileId") REFERENCES "ClientProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
