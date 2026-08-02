import { DEMO_BUSINESS_ID, DEMO_EMAIL, DEMO_PASSWORD, DEMO_SUBSCRIPTION_ID } from "./constants";
import type { MockUserRecord } from "./types";

const USERS_KEY = "reviewhub-mock-users";

/** NOT real hashing — mock placeholder only. Backend will use Argon2 via Better Auth. */
function mockHash(password: string): string {
  return `mock$${btoa(unescape(encodeURIComponent(password)))}`;
}

function readRaw(): MockUserRecord[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(USERS_KEY);
  return raw ? (JSON.parse(raw) as MockUserRecord[]) : [];
}

function writeRaw(users: MockUserRecord[]) {
  window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function seedIfEmpty(): MockUserRecord[] {
  const existing = readRaw();
  if (existing.length > 0) return existing;

  const now = new Date().toISOString();
  const seeded: MockUserRecord[] = [
    {
      _id: "usr_demo_001",
      name: "John Carter",
      email: DEMO_EMAIL,
      passwordHash: mockHash(DEMO_PASSWORD),
      role: "owner",
      businessId: DEMO_BUSINESS_ID,
      subscriptionId: DEMO_SUBSCRIPTION_ID,
      emailVerified: true,
      createdAt: now,
      updatedAt: now,
    },
  ];
  writeRaw(seeded);
  return seeded;
}

export function getAllUsers(): MockUserRecord[] {
  return seedIfEmpty();
}

export function findUserByEmail(email: string): MockUserRecord | undefined {
  return getAllUsers().find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export function verifyPassword(record: MockUserRecord, password: string): boolean {
  return record.passwordHash === mockHash(password);
}

export function createUser(input: { name: string; email: string; password: string }): MockUserRecord {
  const now = new Date().toISOString();
  const record: MockUserRecord = {
    _id: `usr_${crypto.randomUUID()}`,
    name: input.name,
    email: input.email,
    passwordHash: mockHash(input.password),
    role: "owner",
    businessId: DEMO_BUSINESS_ID,
    subscriptionId: DEMO_SUBSCRIPTION_ID,
    emailVerified: false,
    createdAt: now,
    updatedAt: now,
  };
  writeRaw([...getAllUsers(), record]);
  return record;
}
