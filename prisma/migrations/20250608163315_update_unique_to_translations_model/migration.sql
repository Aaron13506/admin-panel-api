/*
  Warnings:

  - A unique constraint covering the columns `[modelType,modelId,modelProp,language,keyword]` on the table `Translations` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "Translations_language_keyword_key";

-- CreateIndex
CREATE UNIQUE INDEX "Translations_modelType_modelId_modelProp_language_keyword_key" ON "Translations"("modelType", "modelId", "modelProp", "language", "keyword");
