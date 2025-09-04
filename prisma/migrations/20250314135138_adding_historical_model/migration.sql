-- CreateTable
CREATE TABLE "HistoryActions" (
    "id" SERIAL NOT NULL,
    "operation_type" VARCHAR(100) NOT NULL,
    "details" TEXT,
    "observations" TEXT,
    "model_type" TEXT,
    "model_id" INTEGER,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HistoryActions_pkey" PRIMARY KEY ("id")
);
