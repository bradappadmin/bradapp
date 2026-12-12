/**
 * Save and restore the static sample bay across logout and reload.
 * IndexedDB keeps family accounts on this browser; the live MySQL API is still
 * the shared store when it is connected.
 */
import {
  exportSampleListingPatches,
  importSampleListingPatches,
} from "./catalogue-seed";
import {
  exportSampleAuthSnapshot,
  restoreSampleAuthSnapshot,
} from "./sample-auth";
import {
  clearSampleBaySnapshot,
  readSampleBaySnapshot,
  writeSampleBaySnapshot,
  type SampleBaySnapshot,
} from "./sample-store";
import {
  exportSampleBayAdminSnapshot,
  restoreSampleBayAdminSnapshot,
} from "./sample-bay";
import {
  exportSampleGamesSnapshot,
  restoreSampleGamesSnapshot,
} from "./sample-games";
import {
  exportSampleTradeSnapshot,
  restoreSampleTradeSnapshot,
} from "./sample-trade";
import type { LedgerEntry, PurchasedCar } from "./api";

let hydratePromise: Promise<void> | null = null;
let hydrated = false;

function asSnapshot(): SampleBaySnapshot {
  const auth = exportSampleAuthSnapshot();
  const trade = exportSampleTradeSnapshot();
  return {
    version: 1,
    members: auth.members,
    nextMemberId: auth.nextMemberId,
    session: auth.session,
    listingPatches: exportSampleListingPatches(),
    purchases: trade.purchases,
    ledgers: trade.ledgers,
    nextLedgerId: trade.nextLedgerId,
    removedUserIds: exportSampleBayAdminSnapshot().removedUserIds,
    gameRounds: exportSampleGamesSnapshot().rounds,
    nextGameRoundId: exportSampleGamesSnapshot().nextRoundId,
  };
}

export async function persistSampleBay(): Promise<void> {
  await writeSampleBaySnapshot(asSnapshot());
}

export async function hydrateSampleBay(): Promise<void> {
  if (hydrated) return;
  if (!hydratePromise) {
    hydratePromise = (async () => {
      const snapshot = await readSampleBaySnapshot();
      if (snapshot) {
        restoreSampleAuthSnapshot({
          members: snapshot.members,
          nextMemberId: snapshot.nextMemberId,
          session: snapshot.session,
        });
        importSampleListingPatches(snapshot.listingPatches ?? []);
        restoreSampleTradeSnapshot({
          purchases: (snapshot.purchases ?? []) as Array<[number, PurchasedCar[]]>,
          ledgers: (snapshot.ledgers ?? []) as Array<[number, LedgerEntry[]]>,
          nextLedgerId: snapshot.nextLedgerId,
        });
        restoreSampleBayAdminSnapshot({ removedUserIds: snapshot.removedUserIds });
        restoreSampleGamesSnapshot({
          rounds: snapshot.gameRounds as Parameters<typeof restoreSampleGamesSnapshot>[0]["rounds"],
          nextRoundId: snapshot.nextGameRoundId,
        });
      }
      hydrated = true;
    })().catch(() => {
      hydrated = true;
    });
  }
  await hydratePromise;
}

/** Test helper — allow the next hydrate to re-read the saved snapshot. */
export function forgetSampleBayHydration(): void {
  hydratePromise = null;
  hydrated = false;
}

/** Test helper — forget persisted sample-bay accounts and in-memory hydrate state. */
export async function resetSampleBayPersistence(): Promise<void> {
  forgetSampleBayHydration();
  await clearSampleBaySnapshot();
}
