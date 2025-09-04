-- CreateTable
CREATE TABLE "BetTypeTemplate" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "text1" VARCHAR(50),
    "textx" VARCHAR(50),
    "text2" VARCHAR(50),
    "type1" VARCHAR(50),
    "typex" VARCHAR(50),
    "type2" VARCHAR(50),
    "time" VARCHAR(100),
    "active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BetTypeTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "BetTypeTemplate_name_key" ON "BetTypeTemplate"("name");
