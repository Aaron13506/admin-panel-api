-- CreateTable
CREATE TABLE "ClientUser" (
    "id" SERIAL NOT NULL,
    "uid" UUID NOT NULL,
    "username" VARCHAR(100) NOT NULL,
    "token" VARCHAR(100) NOT NULL,
    "status" BOOLEAN DEFAULT true,
    "client_id" INTEGER NOT NULL,
    "currency_id" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClientUser_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ClientUser_uid_key" ON "ClientUser"("uid");

-- CreateIndex
CREATE UNIQUE INDEX "ClientUser_currency_id_key" ON "ClientUser"("currency_id");

-- AddForeignKey
ALTER TABLE "ClientUser" ADD CONSTRAINT "ClientUser_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "Client"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClientUser" ADD CONSTRAINT "ClientUser_currency_id_fkey" FOREIGN KEY ("currency_id") REFERENCES "Currency"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
