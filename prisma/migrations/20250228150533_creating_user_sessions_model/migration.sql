-- CreateTable
CREATE TABLE "ClientUserSession" (
    "id" SERIAL NOT NULL,
    "uid" UUID NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "token" VARCHAR(100) NOT NULL,
    "client_user_id" INTEGER NOT NULL,
    "client_id" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClientUserSession_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ClientUserSession_uid_key" ON "ClientUserSession"("uid");

-- AddForeignKey
ALTER TABLE "ClientUserSession" ADD CONSTRAINT "ClientUserSession_client_user_id_fkey" FOREIGN KEY ("client_user_id") REFERENCES "ClientUser"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClientUserSession" ADD CONSTRAINT "ClientUserSession_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "Client"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
