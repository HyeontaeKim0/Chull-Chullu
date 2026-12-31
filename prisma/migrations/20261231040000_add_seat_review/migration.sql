-- AlterTable
ALTER TABLE "BoardPost" ADD COLUMN     "features" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "rating" INTEGER;
