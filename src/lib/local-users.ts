import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { AppRole } from "@/lib/session";

export type LocalUser = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  role: AppRole;
  divisionId?: "arua-central" | "ayivu";
  ward?: string;
  points: number;
  badges: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
};

const runtimeDir = path.join(process.cwd(), "data", "runtime");
const usersFile = path.join(runtimeDir, "users.json");
let queue = Promise.resolve();

async function readUnsafe(): Promise<LocalUser[]> {
  try {
    return JSON.parse(await readFile(usersFile, "utf8")) as LocalUser[];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

async function writeUnsafe(users: LocalUser[]) {
  await mkdir(runtimeDir, { recursive: true });
  await writeFile(usersFile, JSON.stringify(users, null, 2), "utf8");
}

export async function listLocalUsers() {
  await queue;
  return readUnsafe();
}

export async function findLocalUserByEmail(email: string) {
  const users = await listLocalUsers();
  return users.find((user) => user.email === email.trim().toLowerCase()) ?? null;
}

export async function findLocalUserById(id: string) {
  const users = await listLocalUsers();
  return users.find((user) => user._id === id) ?? null;
}

export async function createLocalUser(input: Omit<LocalUser, "_id" | "points" | "badges" | "isActive" | "createdAt" | "updatedAt">) {
  let created!: LocalUser;
  queue = queue.catch(() => undefined).then(async () => {
    const users = await readUnsafe();
    const email = input.email.trim().toLowerCase();
    if (users.some((user) => user.email === email)) throw new Error("An account already exists for this email");
    const now = new Date().toISOString();
    created = { ...input, email, _id: `local-${crypto.randomUUID()}`, points: 0, badges: [], isActive: true, createdAt: now, updatedAt: now };
    users.unshift(created);
    await writeUnsafe(users);
  });
  await queue;
  return created;
}

export async function updateLocalUser(id: string, input: Partial<Pick<LocalUser, "name" | "phone" | "role" | "divisionId" | "ward" | "isActive" | "lastLoginAt">>) {
  let updated: LocalUser | null = null;
  queue = queue.catch(() => undefined).then(async () => {
    const users = await readUnsafe();
    const index = users.findIndex((user) => user._id === id);
    if (index < 0) return;
    users[index] = { ...users[index], ...input, updatedAt: new Date().toISOString() };
    updated = users[index];
    await writeUnsafe(users);
  });
  await queue;
  return updated;
}

export function publicLocalUser(user: LocalUser) {
  const { passwordHash: _passwordHash, ...safe } = user;
  void _passwordHash;
  return { ...safe, storage: "local" as const };
}
