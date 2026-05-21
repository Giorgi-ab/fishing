-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Region" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameKa" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Region_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Lake" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameKa" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "regionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Lake_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FishSpecies" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameKa" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "preferredMinC" DOUBLE PRECISION NOT NULL,
    "preferredMaxC" DOUBLE PRECISION NOT NULL,
    "pressureBias" DOUBLE PRECISION NOT NULL,
    "moonWeight" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FishSpecies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LakeSpecies" (
    "lakeId" TEXT NOT NULL,
    "fishSpeciesId" TEXT NOT NULL,

    CONSTRAINT "LakeSpecies_pkey" PRIMARY KEY ("lakeId","fishSpeciesId")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Region_name_key" ON "Region"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Lake_name_key" ON "Lake"("name");

-- CreateIndex
CREATE INDEX "Lake_regionId_idx" ON "Lake"("regionId");

-- CreateIndex
CREATE UNIQUE INDEX "FishSpecies_name_key" ON "FishSpecies"("name");

-- CreateIndex
CREATE UNIQUE INDEX "FishSpecies_slug_key" ON "FishSpecies"("slug");

-- AddForeignKey
ALTER TABLE "Lake" ADD CONSTRAINT "Lake_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "Region"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LakeSpecies" ADD CONSTRAINT "LakeSpecies_lakeId_fkey" FOREIGN KEY ("lakeId") REFERENCES "Lake"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LakeSpecies" ADD CONSTRAINT "LakeSpecies_fishSpeciesId_fkey" FOREIGN KEY ("fishSpeciesId") REFERENCES "FishSpecies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
