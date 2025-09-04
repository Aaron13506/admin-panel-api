-- AlterTable
ALTER TABLE "ClientProfile" ADD COLUMN     "leaguesPromoted" TEXT[];

-- CreateTable
CREATE TABLE "LeagueGroupByClient" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "coverImage" TEXT,
    "leagues" TEXT[],
    "position" INTEGER,
    "clientProfileId" INTEGER NOT NULL,

    CONSTRAINT "LeagueGroupByClient_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "LeagueGroupByClient" ADD CONSTRAINT "LeagueGroupByClient_clientProfileId_fkey" FOREIGN KEY ("clientProfileId") REFERENCES "ClientProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
