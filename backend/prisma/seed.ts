import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const testUsers = [
  {
    name: "Giorgi Test",
    email: "giorgi.test@example.com",
    password: "TestPass123"
  },
  {
    name: "Nino Test",
    email: "nino.test@example.com",
    password: "TestPass123"
  }
];

const regions = [
  { name: "Tbilisi", nameKa: "თბილისი" },
  { name: "Kakheti", nameKa: "კახეთი" },
  { name: "Mtskheta-Mtianeti", nameKa: "მცხეთა-მთიანეთი" },
  { name: "Kvemo Kartli", nameKa: "ქვემო ქართლი" },
  { name: "Shida Kartli", nameKa: "შიდა ქართლი" },
  { name: "Samtskhe-Javakheti", nameKa: "სამცხე-ჯავახეთი" },
  { name: "Imereti", nameKa: "იმერეთი" },
  { name: "Samegrelo-Zemo Svaneti", nameKa: "სამეგრელო-ზემო სვანეთი" },
  { name: "Guria", nameKa: "გურია" },
  { name: "Adjara", nameKa: "აჭარა" },
  { name: "Racha-Lechkhumi", nameKa: "რაჭა-ლეჩხუმი" }
];

const fishSpecies = [
  {
    name: "Common Carp",
    nameKa: "კობრი/კარპი",
    slug: "common-carp",
    preferredMinC: 18,
    preferredMaxC: 28,
    pressureBias: 1014,
    moonWeight: 1.05
  },
  {
    name: "Crucian Carp",
    nameKa: "კარასი",
    slug: "crucian-carp",
    preferredMinC: 17,
    preferredMaxC: 27,
    pressureBias: 1013,
    moonWeight: 1
  },
  {
    name: "Catfish",
    nameKa: "ლოქო",
    slug: "catfish",
    preferredMinC: 20,
    preferredMaxC: 30,
    pressureBias: 1010,
    moonWeight: 1.2
  },
  {
    name: "Rainbow Trout",
    nameKa: "კალმახი",
    slug: "rainbow-trout",
    preferredMinC: 8,
    preferredMaxC: 18,
    pressureBias: 1016,
    moonWeight: 0.9
  },
  {
    name: "Barbel",
    nameKa: "წვერა",
    slug: "barbel",
    preferredMinC: 14,
    preferredMaxC: 24,
    pressureBias: 1012,
    moonWeight: 1
  }
];

const lakes = [
  {
    name: "Zhinvali Reservoir",
    nameKa: "ჟინვალი",
    regionName: "Mtskheta-Mtianeti",
    latitude: 42.1647,
    longitude: 44.7726,
    description: "Mountain reservoir north of Tbilisi with clear water, steep banks, and productive cold-season fishing."
  },
  {
    name: "Sioni Reservoir",
    nameKa: "სიონი",
    regionName: "Mtskheta-Mtianeti",
    latitude: 41.9958,
    longitude: 45.0081,
    description: "Reservoir near Sioni village, popular for carp, crucian carp, barbel, and weekend shore fishing."
  },
  {
    name: "Tbilisi Sea",
    nameKa: "თბილისის ზღვა",
    regionName: "Tbilisi",
    latitude: 41.7606,
    longitude: 44.8597,
    description: "Large reservoir on the north-eastern edge of Tbilisi with accessible urban fishing areas."
  },
  {
    name: "Kumisi Lake",
    nameKa: "კუმისი",
    regionName: "Kvemo Kartli",
    latitude: 41.5869,
    longitude: 44.8274,
    description: "Lowland lake south of Tbilisi known for carp and crucian carp fishing in warmer months."
  },
  {
    name: "Shaori Reservoir",
    nameKa: "შაორი",
    regionName: "Racha-Lechkhumi",
    latitude: 42.4664,
    longitude: 43.1135,
    description: "Scenic highland reservoir in Racha with cool water and strong trout potential."
  },
  {
    name: "Paliastomi Lake",
    nameKa: "პალიასტომი",
    regionName: "Samegrelo-Zemo Svaneti",
    latitude: 42.1204,
    longitude: 41.7213,
    description: "Coastal lake near Poti connected with wetlands and brackish influences, suitable for varied species."
  },
  {
    name: "Paravani Lake",
    nameKa: "ფარავანი",
    regionName: "Samtskhe-Javakheti",
    latitude: 41.4376,
    longitude: 43.7998,
    description: "Georgia's largest natural lake by area, a high-altitude cold-water fishery in Javakheti."
  },
  {
    name: "Bazaleti Lake",
    nameKa: "ბაზალეთი",
    regionName: "Mtskheta-Mtianeti",
    latitude: 42.0529,
    longitude: 44.6942,
    description: "Accessible lake near Dusheti with calm banks and popular recreational fishing."
  }
];

async function main() {
  for (const user of testUsers) {
    const passwordHash = await bcrypt.hash(user.password, 12);

    await prisma.user.upsert({
      where: { email: user.email },
      update: {
        name: user.name,
        passwordHash
      },
      create: {
        name: user.name,
        email: user.email,
        passwordHash
      }
    });
  }

  for (const [index, region] of regions.entries()) {
    await prisma.region.upsert({
      where: { name: region.name },
      update: { nameKa: region.nameKa, sortOrder: index + 1 },
      create: { ...region, sortOrder: index + 1 }
    });
  }

  for (const species of fishSpecies) {
    await prisma.fishSpecies.upsert({
      where: { slug: species.slug },
      update: species,
      create: species
    });
  }

  const allSpecies = await prisma.fishSpecies.findMany();

  for (const lake of lakes) {
    const region = await prisma.region.findUniqueOrThrow({
      where: { name: lake.regionName }
    });

    const savedLake = await prisma.lake.upsert({
      where: { name: lake.name },
      update: {
        nameKa: lake.nameKa,
        description: lake.description,
        latitude: lake.latitude,
        longitude: lake.longitude,
        regionId: region.id
      },
      create: {
        name: lake.name,
        nameKa: lake.nameKa,
        description: lake.description,
        latitude: lake.latitude,
        longitude: lake.longitude,
        regionId: region.id
      }
    });

    for (const species of allSpecies) {
      await prisma.lakeSpecies.upsert({
        where: {
          lakeId_fishSpeciesId: {
            lakeId: savedLake.id,
            fishSpeciesId: species.id
          }
        },
        update: {},
        create: {
          lakeId: savedLake.id,
          fishSpeciesId: species.id
        }
      });
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
    console.log("Seeded test users, Georgian fishing regions, lakes, and fish species.");
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
