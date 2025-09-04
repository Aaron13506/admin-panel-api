/*
  Warnings:

  - A unique constraint covering the columns `[email,client_id]` on the table `ClientUser` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "ClientUser_email_key";

-- CreateIndex
CREATE UNIQUE INDEX "ClientUser_email_client_id_key" ON "ClientUser"("email", "client_id");
