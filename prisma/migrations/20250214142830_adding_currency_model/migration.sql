-- CreateTable
CREATE TABLE "Currency" (
    "id" SERIAL NOT NULL,
    "uid" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "prefix" VARCHAR(3) NOT NULL,
    "status" BOOLEAN DEFAULT true,

    CONSTRAINT "Currency_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Currency_uid_key" ON "Currency"("uid");

-- CreateIndex
CREATE UNIQUE INDEX "Currency_prefix_key" ON "Currency"("prefix");
