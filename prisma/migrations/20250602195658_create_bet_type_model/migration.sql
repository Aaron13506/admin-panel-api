-- CreateTable
CREATE TABLE "BetType" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "betTypeTemplateId" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BetType_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "BetType_name_key" ON "BetType"("name");

-- AddForeignKey
ALTER TABLE "BetType" ADD CONSTRAINT "BetType_betTypeTemplateId_fkey" FOREIGN KEY ("betTypeTemplateId") REFERENCES "BetTypeTemplate"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
