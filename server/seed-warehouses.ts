import { getDb } from "./db";
import { warehouses } from "../drizzle/schema";

const warehouseData = [
  {
    name: "Warehouse 1 - Central",
    code: "WH001",
    address: "Street 63, Sangkat Boeung Keng Kang I, Khan Chamkarmon, Phnom Penh",
    latitude: "11.55640000",
    longitude: "104.92820000",
    capacity: 5000,
    phone: "+855 23 999 001",
  },
  {
    name: "Warehouse 2 - North",
    code: "WH002",
    address: "Street 271, Sangkat Phsar Doeum, Khan Tuol Kork, Phnom Penh",
    latitude: "11.59230000",
    longitude: "104.92650000",
    capacity: 4000,
    phone: "+855 23 999 002",
  },
  {
    name: "Warehouse 3 - South",
    code: "WH003",
    address: "Street 143, Sangkat Chrang Chamreh, Khan Pur Senchey, Phnom Penh",
    latitude: "11.50820000",
    longitude: "104.92650000",
    capacity: 3500,
    phone: "+855 23 999 003",
  },
  {
    name: "Warehouse 4 - East",
    code: "WH004",
    address: "Street 2004, Sangkat Kakab, Khan Pur Senchey, Phnom Penh",
    latitude: "11.52820000",
    longitude: "104.95820000",
    capacity: 4500,
    phone: "+855 23 999 004",
  }
];

async function seedWarehouses() {
  try {
    const db = await getDb();
    if (!db) {
      throw new Error("Database connection failed");
    }

    console.log("Seeding warehouses...");

    for (const warehouse of warehouseData) {
      await db.insert(warehouses).values(warehouse);
      console.log(`✓ Created warehouse: ${warehouse.name}`);
    }

    console.log("\n✓ All warehouses seeded successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding warehouses:", error);
    process.exit(1);
  }
}

seedWarehouses();
