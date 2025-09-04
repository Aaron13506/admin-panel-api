-- CreateTable
CREATE TABLE "General" (
    "id" SERIAL NOT NULL,
    "uid" UUID NOT NULL,
    "config" VARCHAR(255) NOT NULL,
    "settings" JSONB NOT NULL,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "General_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "General_uid_key" ON "General"("uid");
