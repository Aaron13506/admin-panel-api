-- CreateTable
CREATE TABLE "Translations" (
    "id" SERIAL NOT NULL,
    "language" VARCHAR(10) NOT NULL,
    "keyword" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Translations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Translations_language_keyword_key" ON "Translations"("language", "keyword");
