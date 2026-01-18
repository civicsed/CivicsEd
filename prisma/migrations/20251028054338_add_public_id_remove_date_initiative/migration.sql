/*
  Warnings:

  - You are about to drop the column `date` on the `Initiative` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[publicId]` on the table `Initiative` will be added. If there are existing duplicate values, this will fail.
  - The required column `publicId` was added to the `Initiative` table with a prisma-level default value. This is not possible if the table is not empty. Please add this column as optional, then populate it before making it required.

*/
-- AlterTable
ALTER TABLE "Initiative" DROP COLUMN "date",
ADD COLUMN     "publicId" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Initiative_publicId_key" ON "Initiative"("publicId");
