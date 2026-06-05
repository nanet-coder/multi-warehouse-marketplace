import { getAllWarehouses, getAllWarehouseInventory, getWarehouseInventory } from "../db";

/**
 * Warehouse location coordinates (Phnom Penh, Cambodia)
 */
export const WAREHOUSE_LOCATIONS: Record<
  number,
  { latitude: number; longitude: number }
> = {
  1: { latitude: 11.5564, longitude: 104.9282 }, // Central
  2: { latitude: 11.5897, longitude: 104.9282 }, // North
  3: { latitude: 11.5331, longitude: 104.9564 }, // East
  4: { latitude: 11.5331, longitude: 104.8847 }, // West
};

/**
 * Calculate distance between two coordinates using Haversine formula
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Warehouse selection criteria
 */
interface WarehouseScore {
  warehouseId: number;
  score: number;
  stockAvailable: number;
  distance: number;
}

/**
 * Select the best warehouse for an order based on:
 * 1. Stock availability (must have enough stock)
 * 2. Distance to customer (closest warehouse preferred)
 * 3. Processing speed (warehouses with lower load preferred)
 */
export async function selectBestWarehouse(
  productId: number,
  quantity: number,
  customerLat: number,
  customerLon: number
): Promise<number | null> {
  const warehouses = await getAllWarehouses();
  if (!warehouses.length) return null;

  const inventory = await getAllWarehouseInventory(productId);
  if (!inventory.length) return null;

  const inventoryMap = new Map(
    inventory.map((inv) => [inv.warehouseId, inv])
  );

  const scores: WarehouseScore[] = [];

  for (const warehouse of warehouses) {
    const inv = inventoryMap.get(warehouse.id);
    if (!inv) continue;

    const availableStock = (inv.stockQuantity ?? 0) - (inv.reservedQuantity ?? 0);
    if (availableStock < quantity) continue;

    const warehouseLat = parseFloat(warehouse.latitude.toString());
    const warehouseLon = parseFloat(warehouse.longitude.toString());
    const distance = calculateDistance(
      customerLat,
      customerLon,
      warehouseLat,
      warehouseLon
    );

    // Scoring: prioritize stock availability and proximity
    // Score = (available_stock / required_quantity) * 100 - distance * 10
    const score = (availableStock / quantity) * 100 - distance * 10;

    scores.push({
      warehouseId: warehouse.id,
      score,
      stockAvailable: availableStock,
      distance,
    });
  }

  if (!scores.length) return null;

  // Sort by score descending and return the best warehouse
  scores.sort((a, b) => b.score - a.score);
  return scores[0].warehouseId;
}

/**
 * Get all warehouses with their current stock for a product
 */
export async function getWarehouseStockInfo(productId: number) {
  const inventory = await getAllWarehouseInventory(productId);
  const warehouses = await getAllWarehouses();

  return warehouses.map((warehouse) => {
    const inv = inventory.find((i) => i.warehouseId === warehouse.id);
    const stock = inv?.stockQuantity ?? 0;
    const reserved = inv?.reservedQuantity ?? 0;
    return {
      warehouseId: warehouse.id,
      warehouseName: warehouse.name,
      code: warehouse.code,
      address: warehouse.address,
      latitude: parseFloat(warehouse.latitude.toString()),
      longitude: parseFloat(warehouse.longitude.toString()),
      stockQuantity: stock,
      reservedQuantity: reserved,
      availableStock: stock - reserved,
    };
  });
}
