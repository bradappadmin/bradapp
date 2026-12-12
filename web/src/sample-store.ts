/**
 * Persistent sample-bay store for the static publish host.
 * Uses IndexedDB (not localStorage) so signed-up family accounts survive
 * logout and reload in this browser.
 */

const DB_NAME = "bradapp-sample-bay";
const STORE_NAME = "kv";
const SNAPSHOT_KEY = "snapshot";

export type SampleBaySnapshot = {
  version: 1;
  members: Array<{
    id: number;
    email: string;
    displayName: string;
    bio: string | null;
    role: "super_admin" | "admin" | "member";
    coinBalance: number;
  }>;
  nextMemberId: number;
  session: SampleBaySnapshot["members"][number] | null;
  listingPatches: Array<
    [
      number,
      Partial<{
        ownerUserId: number | null;
        ownerLabel: string;
        status: "available" | "owned" | "sold";
        coinPrice: number;
        colour: string;
      }>,
    ]
  >;
  purchases: Array<[number, unknown[]]>;
  ledgers: Array<[number, unknown[]]>;
  nextLedgerId: number;
  removedUserIds?: number[];
  gameRounds?: unknown[];
  nextGameRoundId?: number;
};

const memory = new Map<string, SampleBaySnapshot>();

function hasIndexedDb(): boolean {
  return typeof indexedDB !== "undefined";
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open sample bay store"));
  });
}

async function idbGet(): Promise<SampleBaySnapshot | null> {
  const db = await openDb();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const request = tx.objectStore(STORE_NAME).get(SNAPSHOT_KEY);
      request.onsuccess = () => {
        const value = request.result as SampleBaySnapshot | undefined;
        resolve(value && value.version === 1 ? value : null);
      };
      request.onerror = () => reject(request.error ?? new Error("Could not read sample bay store"));
    });
  } finally {
    db.close();
  }
}

async function idbSet(snapshot: SampleBaySnapshot): Promise<void> {
  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(snapshot, SNAPSHOT_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("Could not save sample bay store"));
    });
  } finally {
    db.close();
  }
}

async function idbClear(): Promise<void> {
  const db = await openDb();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(SNAPSHOT_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error ?? new Error("Could not clear sample bay store"));
    });
  } finally {
    db.close();
  }
}

export async function readSampleBaySnapshot(): Promise<SampleBaySnapshot | null> {
  const cached = memory.get(SNAPSHOT_KEY);
  if (cached) return cached;
  if (!hasIndexedDb()) return null;
  try {
    const stored = await idbGet();
    if (stored) memory.set(SNAPSHOT_KEY, stored);
    return stored;
  } catch {
    return null;
  }
}

export async function writeSampleBaySnapshot(snapshot: SampleBaySnapshot): Promise<void> {
  memory.set(SNAPSHOT_KEY, snapshot);
  if (!hasIndexedDb()) return;
  try {
    await idbSet(snapshot);
  } catch {
    // Keep the in-memory copy if IndexedDB is blocked.
  }
}

export async function clearSampleBaySnapshot(): Promise<void> {
  memory.delete(SNAPSHOT_KEY);
  if (!hasIndexedDb()) return;
  try {
    await idbClear();
  } catch {
    // Ignore store-clear failures in tests or private browsing.
  }
}
