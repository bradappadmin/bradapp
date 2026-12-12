/**
 * Sample-bay garage, wallet, and purchases for static publish-app hosting.
 * State lives in memory for this tab, matching sample auth.
 */
import type { GarageCar, LedgerEntry, PurchasedCar } from "./api";
import { patchSampleListing, sampleListing, resetSampleListingPatches } from "./catalogue-seed";
import { loadSampleSession, setSampleUserBalance } from "./sample-auth";
import type { User } from "./types";

const purchasesByUser = new Map<number, PurchasedCar[]>();
const ledgerByUser = new Map<number, LedgerEntry[]>();
let nextLedgerId = 1;

function nowIso(): string {
  return new Date().toISOString();
}

function ensureLedger(user: User): LedgerEntry[] {
  const existing = ledgerByUser.get(user.id);
  if (existing) return existing;
  const starter: LedgerEntry = {
    id: nextLedgerId,
    delta: user.coinBalance,
    balanceAfter: user.coinBalance,
    reason: "seed",
    listingId: null,
    note: "Opening Brad Coin balance",
    createdAt: nowIso(),
  };
  nextLedgerId += 1;
  const rows = [starter];
  ledgerByUser.set(user.id, rows);
  return rows;
}

function requireSampleUser(): User {
  const sample = loadSampleSession();
  if (!sample) {
    throw new Error("Sign in to use the sample bay garage.");
  }
  return sample.user;
}

function toGarageCar(listing: NonNullable<ReturnType<typeof sampleListing>>): GarageCar {
  return {
    id: listing.id,
    make: listing.make,
    model: listing.model,
    trimName: listing.trimName,
    bodyType: listing.bodyType,
    bhp: listing.bhp,
    topSpeedMph: listing.topSpeedMph,
    zeroToSixtySecs: listing.zeroToSixtySecs,
    conditionType: listing.conditionType,
    year: listing.year,
    colour: listing.colour,
    mileage: listing.mileage,
    coinPrice: listing.coinPrice,
    status: listing.status,
    ownerLabel: listing.ownerLabel,
    garageName: listing.garageName,
    garageCity: listing.garageCity,
  };
}

/** Test helper — clears sample purchases, ledgers, and listing ownership. */
export function resetSampleTrade(): void {
  purchasesByUser.clear();
  ledgerByUser.clear();
  nextLedgerId = 1;
  resetSampleListingPatches();
}

export function exportSampleTradeSnapshot(): {
  purchases: Array<[number, PurchasedCar[]]>;
  ledgers: Array<[number, LedgerEntry[]]>;
  nextLedgerId: number;
} {
  return {
    purchases: [...purchasesByUser.entries()].map(([id, rows]) => [id, rows.map((row) => ({ ...row }))]),
    ledgers: [...ledgerByUser.entries()].map(([id, rows]) => [id, rows.map((row) => ({ ...row }))]),
    nextLedgerId,
  };
}

export function restoreSampleTradeSnapshot(snapshot: {
  purchases?: Array<[number, PurchasedCar[]]>;
  ledgers?: Array<[number, LedgerEntry[]]>;
  nextLedgerId?: number;
}): void {
  purchasesByUser.clear();
  ledgerByUser.clear();
  for (const [id, rows] of snapshot.purchases ?? []) {
    purchasesByUser.set(id, Array.isArray(rows) ? rows.map((row) => ({ ...row })) : []);
  }
  for (const [id, rows] of snapshot.ledgers ?? []) {
    ledgerByUser.set(id, Array.isArray(rows) ? rows.map((row) => ({ ...row })) : []);
  }
  if (Number.isFinite(snapshot.nextLedgerId) && (snapshot.nextLedgerId ?? 0) >= 1) {
    nextLedgerId = snapshot.nextLedgerId as number;
  }
}

export function sampleBuyListing(
  user: User,
  listingId: number,
): { ok: boolean; listingId: number; coinPrice: number; balance: number } {
  if (!Number.isFinite(listingId) || listingId <= 0) {
    throw new Error("Invalid listing id");
  }
  const listing = sampleListing(listingId);
  if (!listing) {
    throw new Error("Listing not found.");
  }
  if (listing.status !== "available") {
    throw new Error("This car is not for sale.");
  }
  if (listing.ownerUserId != null && listing.ownerUserId === user.id) {
    throw new Error("You already own this listing.");
  }

  const price = listing.coinPrice;
  if (user.coinBalance < price) {
    throw new Error("Not enough Brad Coins for this purchase.");
  }

  const balance = user.coinBalance - price;
  setSampleUserBalance(user.id, user.email, balance);
  patchSampleListing(listingId, {
    ownerUserId: user.id,
    ownerLabel: user.displayName,
    status: "owned",
  });

  const ledger = ensureLedger(user);
  const entry: LedgerEntry = {
    id: nextLedgerId,
    delta: -price,
    balanceAfter: balance,
    reason: "purchase",
    listingId,
    note:
      listing.ownerUserId != null
        ? `Bought listing #${listingId} from ${listing.ownerLabel}`
        : `Bought listing #${listingId}`,
    createdAt: nowIso(),
  };
  nextLedgerId += 1;
  ledger.unshift(entry);

  const purchase: PurchasedCar = {
    ledgerId: entry.id,
    listingId,
    make: listing.make,
    model: listing.model,
    trimName: listing.trimName,
    bodyType: listing.bodyType,
    colour: listing.colour,
    year: listing.year,
    paidPrice: price,
    purchasedAt: entry.createdAt,
    sellerDisplayName: listing.ownerUserId != null ? listing.ownerLabel : null,
  };
  const history = purchasesByUser.get(user.id) ?? [];
  history.unshift(purchase);
  purchasesByUser.set(user.id, history);

  return { ok: true, listingId, coinPrice: price, balance };
}

export function sampleGarage(): {
  cars: GarageCar[];
  totalValue: number;
  showcaseListingId: number | null;
} {
  const user = requireSampleUser();
  const cars = sampleOwnedListings(user.id).map(toGarageCar);
  return {
    cars,
    totalValue: cars.reduce((sum, car) => sum + car.coinPrice, 0),
    showcaseListingId: null,
  };
}

export function sampleWallet(): { balance: number; ledger: LedgerEntry[] } {
  const user = requireSampleUser();
  return { balance: user.coinBalance, ledger: [...ensureLedger(user)] };
}

export function sampleLedger(limit = 100): { balance: number; ledger: LedgerEntry[] } {
  const wallet = sampleWallet();
  return { balance: wallet.balance, ledger: wallet.ledger.slice(0, Math.max(1, limit)) };
}

export function samplePurchaseHistory(): { purchases: PurchasedCar[] } {
  const user = requireSampleUser();
  return { purchases: [...(purchasesByUser.get(user.id) ?? [])] };
}

export function sampleSoldHistory(): { sales: [] } {
  requireSampleUser();
  return { sales: [] };
}

/** Credit coins in the sample bay (play rewards, gifts received). */
export function sampleCreditCoins(
  user: User,
  delta: number,
  reason: LedgerEntry["reason"],
  note: string,
  listingId: number | null,
): number {
  const amount = Math.trunc(delta);
  const ledger = ensureLedger(user);
  const balance = user.coinBalance + amount;
  setSampleUserBalance(user.id, user.email, balance);
  const entry: LedgerEntry = {
    id: nextLedgerId,
    delta: amount,
    balanceAfter: balance,
    reason,
    listingId,
    note,
    createdAt: nowIso(),
  };
  nextLedgerId += 1;
  ledger.unshift(entry);
  return balance;
}

/** Debit coins in the sample bay (gifts sent). */
export function sampleDebitCoins(
  user: User,
  amount: number,
  reason: LedgerEntry["reason"],
  note: string,
): number {
  const spend = Math.trunc(amount);
  if (user.coinBalance < spend) {
    throw new Error("Not enough Brad Coins to send this gift.");
  }
  return sampleCreditCoins(user, -spend, reason, note, null);
}

function sampleOwnedListings(userId: number) {
  const owned: NonNullable<ReturnType<typeof sampleListing>>[] = [];
  for (const purchase of purchasesByUser.get(userId) ?? []) {
    const listing = sampleListing(purchase.listingId);
    if (listing && listing.ownerUserId === userId) owned.push(listing);
  }
  return owned;
}
