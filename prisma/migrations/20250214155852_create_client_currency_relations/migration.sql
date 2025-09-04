-- CreateTable
CREATE TABLE "ClientCurrency" (
    "id" SERIAL NOT NULL,
    "client_id" INTEGER NOT NULL,
    "currency_id" INTEGER NOT NULL,
    "status" BOOLEAN DEFAULT true,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClientCurrency_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "ClientCurrency" ADD CONSTRAINT "ClientCurrency_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "Client"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClientCurrency" ADD CONSTRAINT "ClientCurrency_currency_id_fkey" FOREIGN KEY ("currency_id") REFERENCES "Currency"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
