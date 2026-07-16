import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export type LocalListing = {
  _id: string;
  seller?: string;
  sellerSnapshot: { name: string; phone: string };
  material: string;
  quantityKg: number;
  askingPriceUgxPerKg: number;
  divisionId: "arua-central" | "ayivu";
  ward: string;
  location: { type: "Point"; coordinates: [number, number] };
  pickupRequired: boolean;
  availableFrom: string;
  status: "available" | "reserved" | "collected" | "cancelled";
  photos: string[];
  createdAt: string;
  updatedAt: string;
};

export type LocalPickup = {
  _id: string;
  requester?: string;
  requesterSnapshot: { name: string; phone: string };
  listingId?: string;
  material: string;
  quantityKg: number;
  divisionId: "arua-central" | "ayivu";
  ward: string;
  address: string;
  location: { type: "Point"; coordinates: [number, number] };
  preferredDate: string;
  status: "requested" | "accepted" | "scheduled" | "collected" | "cancelled";
  collectionCode: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
};

const runtimeDir = path.join(process.cwd(), "data", "runtime");
const listingsFile = path.join(runtimeDir, "marketplace-listings.json");
const pickupsFile = path.join(runtimeDir, "marketplace-pickups.json");
let queue = Promise.resolve();

async function readJson<T>(file: string): Promise<T[]> {
  try { return JSON.parse(await readFile(file, "utf8")) as T[]; }
  catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") return []; throw error; }
}

async function writeJson<T>(file: string, values: T[]) {
  await mkdir(runtimeDir, { recursive: true });
  await writeFile(file, JSON.stringify(values, null, 2), "utf8");
}

export async function listLocalListings(filters?: { material?: string | null; divisionId?: string | null }) {
  await queue;
  const items = await readJson<LocalListing>(listingsFile);
  return items.filter((item) => item.status === "available" && (!filters?.material || item.material === filters.material) && (!filters?.divisionId || item.divisionId === filters.divisionId));
}

export async function createLocalListing(input: Omit<LocalListing, "_id" | "status" | "createdAt" | "updatedAt">) {
  let created!: LocalListing;
  queue = queue.catch(() => undefined).then(async () => {
    const items = await readJson<LocalListing>(listingsFile);
    const now = new Date().toISOString();
    created = { ...input, _id: `market-${crypto.randomUUID()}`, status: "available", createdAt: now, updatedAt: now };
    items.unshift(created);
    await writeJson(listingsFile, items);
  });
  await queue;
  return created;
}

export async function listLocalPickups() {
  await queue;
  return readJson<LocalPickup>(pickupsFile);
}

export async function createLocalPickup(input: Omit<LocalPickup, "_id" | "status" | "collectionCode" | "createdAt" | "updatedAt">) {
  let created!: LocalPickup;
  queue = queue.catch(() => undefined).then(async () => {
    const items = await readJson<LocalPickup>(pickupsFile);
    const now = new Date().toISOString();
    created = { ...input, _id: `pickup-${crypto.randomUUID()}`, status: "requested", collectionCode: `PUP-${new Date().getFullYear()}-${crypto.randomUUID().replaceAll("-", "").slice(0, 6).toUpperCase()}`, createdAt: now, updatedAt: now };
    items.unshift(created);
    await writeJson(pickupsFile, items);
  });
  await queue;
  return created;
}

export async function updateLocalPickup(id: string, input: Partial<Pick<LocalPickup, "status" | "notes">>) {
  let updated: LocalPickup | null = null;
  const transitions: Record<LocalPickup["status"], LocalPickup["status"][]> = {
    requested: ["accepted", "cancelled"], accepted: ["scheduled", "cancelled"],
    scheduled: ["collected", "cancelled"], collected: [], cancelled: [],
  };
  queue = queue.catch(() => undefined).then(async () => {
    const items = await readJson<LocalPickup>(pickupsFile);
    const index = items.findIndex((item) => item._id === id);
    if (index < 0) return;
    const current = items[index];
    if (input.status && input.status !== current.status && !transitions[current.status].includes(input.status)) {
      throw new Error(`Pickup cannot move from ${current.status} to ${input.status}`);
    }
    items[index] = { ...current, ...input, updatedAt: new Date().toISOString() };
    updated = items[index];
    await writeJson(pickupsFile, items);
  });
  await queue;
  return updated;
}

export async function updateLocalListing(id: string, input: Partial<Pick<LocalListing, "status" | "quantityKg" | "askingPriceUgxPerKg" | "availableFrom">>) {
  let updated: LocalListing | null = null;
  queue = queue.catch(() => undefined).then(async () => {
    const items = await readJson<LocalListing>(listingsFile);
    const index = items.findIndex((item) => item._id === id);
    if (index < 0) return;
    items[index] = { ...items[index], ...input, updatedAt: new Date().toISOString() };
    updated = items[index];
    await writeJson(listingsFile, items);
  });
  await queue;
  return updated;
}

export function publicListing(item: LocalListing) {
  return { ...item, sellerSnapshot: { name: item.sellerSnapshot.name } };
}

export function publicPickup(item: LocalPickup) {
  const { requesterSnapshot: _contact, address: _address, notes: _notes, ...safe } = item;
  void _contact; void _address; void _notes;
  return safe;
}
