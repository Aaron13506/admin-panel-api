-- CreateTable
CREATE TABLE "Setting" (
    "id" TEXT NOT NULL,
    "templateName" TEXT NOT NULL,
    "themes" TEXT[],
    "status" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Setting_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Setting_templateName_key" ON "Setting"("templateName");
