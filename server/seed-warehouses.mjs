import { drizzle } from "drizzle-orm/mysql2";
import { warehouses } from "../drizzle/schema.js";
import mysql from "mysql2/promise";

const warehouseData = [
  {
    name: "Warehouse 1 - Central",
    address: "Street 63, Sangkat Boeung Keng Kang I, Khan Chamkarmon, Phnom Penh",
    latitude: 11.5564,
    longitude: 104.9282,
    capacity: 5000,
    manager: "Sokha",
  },
  {
    name: "Warehouse 2 - North",
    address: "Street 271, Sangkat Phsar Doeum, Khan Tuol Kork, Phnom Penh",
    latitude: 11.5923,
    longitude: 104.9265,
    capacity: 4000,
    manager: "Dara",
  },
  {
    name: "Warehouse 3 - South",
    address: "Street 143, Sangkat Chrang Chamreh, Khan Pur Senchey, Phnom Penh",
    latitude: 11.5082,
    longitude: 104.9265,
    capacity: 3500,
    manager: "Srey",
  },
  {
    name: "Warehouse 4 - East",
    address: "Street 2004, Sangkat Kakab, Khan Pur Senchey, Phnom Penh",
    latitude: 11.5282,
    longitude: 104.9582,
    capacity: 4500,
    manager: "Visal",
  },
];

async function seedWarehouses() {
  try {
    const connection = await mysql.createConnection(process.env.DATABASE_URL);
    const db = drizzle(connection);

    console.log("Seeding warehouses...");

    for (const warehouse of warehouseData) {
      await db.insert(warehouses).values(warehouse);
      console.log(`✓ Created warehouse: ${warehouse.name}`);
    }

    console.log("\n✓ All warehouses seeded successfully!");
    await connection.end();
  } catch (error) {
    console.error("Error seeding warehouses:", error);
    process.exit(1);
  }
}

seedWarehouses();
