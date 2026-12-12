/**
 * In-tab sample bay data for static publish-app hosting.
 * Admin overview, accounts, invites, and the rest of the signed-in bay
 * load from here when the MySQL API is unreachable.
 */
import type {
  ActivityItem,
  AdminCarModel,
  AdminCoinAdjustment,
  AdminGarage,
  AdminHomeStats,
  AdminListing,
  AdminUser,
  CompletedTrade,
  CueCard,
  DailyLoginStatus,
  FamilyInvite,
  FavouriteCar,
  LeaderboardEntry,
  MatchHistoryItem,
  MemberCard,
  MemberProfileCar,
  MemberSummary,
  ReviewCarModel,
  ReviewSummary,
  ReviewType,
  ShowcaseSource,
  TopTrumpsCardVisual,
  TopTrumpsCategory,
  TradeRow,
  WeeklyCupSnapshot,
  WinStreakResult,
} from "./api";
import { SEED_CAR_MODELS, SEED_GARAGES } from "./car-seed-data";
import { buildSampleListings, patchSampleListing, sampleListing } from "./catalogue-seed";
import {
  SAMPLE_BRAD_USER,
  listSampleMembers,
  loadSampleSession,
  removeSampleMemberById,
  replaceSampleUser,
  sampleDailyLogin,
  setSampleUserBalance,
} from "./sample-auth";
import { sampleCreditCoins, sampleDebitCoins } from "./sample-trade";
import { roleLabel, type User } from "./types";

const DEMO_FAMILY: Array<Pick<User, "id" | "email" | "displayName" | "bio" | "coinBalance">> = [
  { id: 2, email: "sam.bay@example.com", displayName: "Sam Bay", bio: "Weekend bay runs and fair trades.", coinBalance: 420 },
  { id: 3, email: "jordan.lap@example.com", displayName: "Jordan Lap", bio: "Top Trumps first, chat later.", coinBalance: 380 },
  { id: 4, email: "casey.apex@example.com", displayName: "Casey Apex", bio: "Collecting pace. Trading for fun.", coinBalance: 310 },
  { id: 5, email: "riley.torque@example.com", displayName: "Riley Torque", bio: "Hot hatches and honest offers.", coinBalance: 290 },
  { id: 6, email: "morgan.drift@example.com", displayName: "Morgan Drift", bio: "Classics in the week, EV torque on Sundays.", coinBalance: 275 },
  { id: 7, email: "priya.pace@example.com", displayName: "Priya Pace", bio: "Catalogue hunter. Bay value watcher.", coinBalance: 340 },
  { id: 8, email: "dana.volt@example.com", displayName: "Dana Volt", bio: "Quiet miles, loud Top Trumps.", coinBalance: 260 },
  { id: 9, email: "elliot.grid@example.com", displayName: "Elliot Grid", bio: "Selling stock, buying stories.", coinBalance: 255 },
];

const WIN_COINS = 25;
const PLAY_COINS = 5;
const CUE_CARDS: CueCard[] = [
  { id: "look", title: "Look", prompt: "Walk around the car and name what stands out." },
  { id: "drive", title: "Drive", prompt: "Say how it feels from the driver’s seat." },
  { id: "value", title: "Value", prompt: "Would you spend the Brad Coins?" },
];

const removedUserIds = new Set<number>();
const adminPatches = new Map<number, Partial<AdminUser>>();
const garagePatches = new Map<number, Partial<AdminGarage>>();
const modelPatches = new Map<number, Partial<AdminCarModel>>();
const favouritesByUser = new Map<number, Set<number>>();
const showcaseByUser = new Map<number, number | null>();
const balances = new Map<number, number>();
const invites: FamilyInvite[] = [];
const coinAdjustments: AdminCoinAdjustment[] = [];
const trades: TradeRow[] = [];
const reviews: ReviewSummary[] = [];
const matches: MatchHistoryItem[] = [];
let requireInviteCode = false;
let nextInviteId = 1;
let nextAdjustmentId = 1;
let nextTradeId = 1;
let nextReviewId = 1;
let nextMatchId = 1;
let housePick = 0;

function nowIso(): string {
  return new Date().toISOString();
}

function requireAdmin(): User {
  const session = loadSampleSession();
  if (!session) throw new Error("Sign in as Brad to open the admin bay.");
  if (session.user.role !== "admin" && session.user.role !== "super_admin") {
    throw new Error("Admin access required.");
  }
  return session.user;
}

function requireUser(): User {
  const session = loadSampleSession();
  if (!session) throw new Error("Sign in to use this sample bay page.");
  return withLiveBalance(session.user);
}

function withLiveBalance(user: User): User {
  const live = balances.get(user.id);
  if (live == null) return user;
  return { ...user, coinBalance: live };
}

function rememberBalance(user: User, balance: number): User {
  balances.set(user.id, balance);
  const next = { ...user, coinBalance: balance };
  replaceSampleUser(next);
  setSampleUserBalance(user.id, user.email, balance);
  return next;
}

function asAdminUser(user: User): AdminUser {
  const live = withLiveBalance(user);
  const patch = adminPatches.get(live.id) ?? {};
  return {
    id: live.id,
    email: live.email,
    displayName: patch.displayName ?? live.displayName,
    role: patch.role ?? live.role,
    coinBalance: live.coinBalance,
    accountStatus: patch.accountStatus ?? "active",
    createdAt: "2026-01-01T00:00:00.000Z",
  };
}

function allSampleUsers(): User[] {
  const session = loadSampleSession();
  const brad = session?.user.id === SAMPLE_BRAD_USER.id ? session.user : SAMPLE_BRAD_USER;
  const demo = DEMO_FAMILY.map((row) => ({
    id: row.id,
    email: row.email,
    displayName: row.displayName,
    bio: row.bio,
    role: "member" as const,
    coinBalance: row.coinBalance,
  }));
  const signedUp = listSampleMembers();
  const byId = new Map<number, User>();
  for (const user of [brad, ...demo, ...signedUp]) byId.set(user.id, withLiveBalance(user));
  if (session && !removedUserIds.has(session.user.id)) {
    byId.set(session.user.id, withLiveBalance(session.user));
  }
  return [...byId.values()].filter((user) => !removedUserIds.has(user.id));
}

function findSampleUser(id: number): User | undefined {
  return allSampleUsers().find((user) => user.id === id);
}

/** Live sample user, including demo-family balances kept for this browser. */
export function sampleBayUser(id: number): User | undefined {
  const found = findSampleUser(id);
  return found ? withLiveBalance(found) : undefined;
}

export function sampleRememberBayBalance(user: User, balance: number): User {
  return rememberBalance(user, balance);
}

export function resetSampleBay(): void {
  adminPatches.clear();
  garagePatches.clear();
  modelPatches.clear();
  favouritesByUser.clear();
  showcaseByUser.clear();
  balances.clear();
  invites.length = 0;
  coinAdjustments.length = 0;
  trades.length = 0;
  reviews.length = 0;
  matches.length = 0;
  requireInviteCode = false;
  nextInviteId = 1;
  nextAdjustmentId = 1;
  nextTradeId = 1;
  nextReviewId = 1;
  nextMatchId = 1;
  housePick = 0;
  removedUserIds.clear();
}

export function exportSampleBayAdminSnapshot(): { removedUserIds: number[] } {
  return { removedUserIds: [...removedUserIds] };
}

export function restoreSampleBayAdminSnapshot(snapshot: { removedUserIds?: number[] }): void {
  removedUserIds.clear();
  for (const id of snapshot.removedUserIds ?? []) {
    if (Number.isFinite(id) && id > 0) removedUserIds.add(id);
  }
}

export function sampleSignupOptions(): { requireInviteCode: boolean } {
  return { requireInviteCode };
}

export function sampleDailyBonus(): { dailyLogin: DailyLoginStatus } {
  const user = requireUser();
  return { dailyLogin: sampleDailyLogin(user.coinBalance) };
}

export function sampleClaimDailyBonus(): { dailyLogin: DailyLoginStatus; user: User } {
  const user = requireUser();
  return { dailyLogin: sampleDailyLogin(user.coinBalance), user };
}

export function sampleChangePassword(): { ok: boolean } {
  requireUser();
  return { ok: true };
}

export function sampleAdminUsers(): { users: AdminUser[] } {
  requireAdmin();
  return { users: allSampleUsers().map((user) => asAdminUser(user)) };
}

export function samplePatchAdminUser(
  id: number,
  body: {
    displayName?: string;
    role?: AdminUser["role"];
    accountStatus?: AdminUser["accountStatus"];
  },
): { user: AdminUser } {
  requireAdmin();
  const current = findSampleUser(id);
  if (!current) throw new Error("Account not found.");
  const next: User = {
    ...current,
    displayName: body.displayName?.trim() || current.displayName,
    role: body.role ?? current.role,
  };
  replaceSampleUser(next);
  adminPatches.set(id, { ...adminPatches.get(id), ...body, displayName: next.displayName });
  return { user: asAdminUser(next) };
}

export function sampleDeleteAdminUser(id: number): { ok: true; removedUserId: number } {
  const admin = requireAdmin();
  if (admin.id === id) throw new Error("You cannot remove your own account.");
  const current = findSampleUser(id);
  if (!current) throw new Error("Account not found.");
  if (admin.role === "admin") {
    if (current.role === "super_admin") throw new Error("Brad cannot remove Napwood’s account.");
    if (current.role === "admin") throw new Error("Brad cannot remove other admin accounts.");
  }
  removeSampleMemberById(id);
  removedUserIds.add(id);
  adminPatches.delete(id);
  balances.delete(id);
  for (const listing of buildSampleListings()) {
    if (listing.ownerUserId === id) {
      patchSampleListing(listing.id, {
        ownerUserId: null,
        ownerLabel: listing.garageName,
        status: "available",
      });
    }
  }
  for (const invite of invites) {
    if (invite.createdByUserId === id) {
      invite.createdByUserId = admin.id;
      invite.createdByDisplayName = admin.displayName;
    }
  }
  return { ok: true, removedUserId: id };
}

export function sampleAdjustAdminCoins(
  id: number,
  body: { delta: number; note?: string },
): { balance: number; ledger: [] } {
  // Sample coin history is served from sampleAdminCoinAdjustments; the wallet
  // ledger stays on sample-trade so admin corrections still show on Accounts.
  const admin = requireAdmin();
  const current = findSampleUser(id);
  if (!current) throw new Error("Account not found.");
  const delta = Math.trunc(body.delta);
  if (!Number.isFinite(delta) || delta === 0) throw new Error("Enter a coin change.");
  const balance = current.coinBalance + delta;
  if (balance < 0) throw new Error("Balance cannot go below zero.");
  rememberBalance(current, balance);
  coinAdjustments.unshift({
    id: nextAdjustmentId,
    userId: current.id,
    userDisplayName: asAdminUser(current).displayName,
    userEmail: current.email,
    delta,
    balanceAfter: balance,
    note: body.note?.trim() || "Sample bay coin correction",
    createdAt: nowIso(),
    createdByUserId: admin.id,
    createdByDisplayName: admin.displayName,
  });
  nextAdjustmentId += 1;
  return { balance, ledger: [] };
}

export function sampleAdminCoinAdjustments(limit = 50): { adjustments: AdminCoinAdjustment[] } {
  requireAdmin();
  return { adjustments: coinAdjustments.slice(0, Math.max(1, limit)) };
}

function garageIdForName(name: string): number {
  const index = SEED_GARAGES.findIndex((garage) => garage.name === name);
  return index >= 0 ? index + 1 : 1;
}

export function sampleAdminGarages(): { garages: AdminGarage[] } {
  requireAdmin();
  return {
    garages: SEED_GARAGES.map((garage, index) => ({
      id: index + 1,
      name: garagePatches.get(index + 1)?.name ?? garage.name,
      city: garagePatches.get(index + 1)?.city ?? garage.city,
      tagline: garagePatches.get(index + 1)?.tagline ?? garage.tagline,
    })),
  };
}

export function samplePatchAdminGarage(
  id: number,
  body: Partial<Pick<AdminGarage, "name" | "city" | "tagline">>,
): { garage: AdminGarage } {
  requireAdmin();
  const current = sampleAdminGarages().garages.find((garage) => garage.id === id);
  if (!current) throw new Error("Garage not found.");
  const next = { ...current, ...body };
  garagePatches.set(id, next);
  return { garage: next };
}

export function sampleAdminCarModels(): { models: AdminCarModel[] } {
  requireAdmin();
  return {
    models: SEED_CAR_MODELS.map((model, index) => ({
      id: index + 1,
      make: model.make,
      model: model.model,
      trimName: model.trimName,
      bodyType: model.bodyType,
      fuel: model.fuel,
      drivetrain: model.drivetrain,
      doors: model.doors,
      seats: model.seats,
      bhp: model.bhp,
      topSpeedMph: model.topSpeedMph,
      zeroToSixtySecs: model.zeroToSixtySecs,
      ...modelPatches.get(index + 1),
    })),
  };
}

export function samplePatchAdminCarModel(
  id: number,
  body: Partial<AdminCarModel>,
): { model: AdminCarModel } {
  requireAdmin();
  const current = sampleAdminCarModels().models.find((model) => model.id === id);
  if (!current) throw new Error("Car model not found.");
  const next = { ...current, ...body, id };
  modelPatches.set(id, next);
  return { model: next };
}

function toAdminListing(id: number): AdminListing | null {
  const listing = sampleListing(id);
  if (!listing) return null;
  return {
    id: listing.id,
    conditionType: listing.conditionType,
    year: listing.year,
    colour: listing.colour,
    mileage: listing.mileage,
    coinPrice: listing.coinPrice,
    ownerLabel: listing.ownerLabel,
    status: listing.status,
    garageId: garageIdForName(listing.garageName),
    make: listing.make,
    model: listing.model,
    trimName: listing.trimName,
    garageName: listing.garageName,
  };
}

export function sampleAdminListings(): { listings: AdminListing[] } {
  requireAdmin();
  return {
    listings: buildSampleListings()
      .map((listing) => toAdminListing(listing.id))
      .filter((listing): listing is AdminListing => listing != null),
  };
}

export function samplePatchAdminListing(
  id: number,
  body: Partial<{
    conditionType: "new" | "used";
    year: number;
    colour: string;
    mileage: number;
    coinPrice: number;
    ownerLabel: string;
    status: "available" | "owned" | "sold";
    garageId: number;
  }>,
): { listing: AdminListing } {
  requireAdmin();
  const current = sampleListing(id);
  if (!current) throw new Error("Listing not found.");
  patchSampleListing(id, {
    colour: body.colour ?? current.colour,
    coinPrice: body.coinPrice ?? current.coinPrice,
    ownerLabel: body.ownerLabel ?? current.ownerLabel,
    status: body.status ?? current.status,
  });
  const listing = toAdminListing(id);
  if (!listing) throw new Error("Listing not found.");
  return {
    listing: {
      ...listing,
      conditionType: body.conditionType ?? listing.conditionType,
      year: body.year ?? listing.year,
      mileage: body.mileage ?? listing.mileage,
      garageId: body.garageId ?? listing.garageId,
    },
  };
}

export function sampleAdminStats(): { stats: AdminHomeStats } {
  requireAdmin();
  const users = sampleAdminUsers().users;
  const listings = sampleAdminListings().listings;
  return {
    stats: {
      memberAccounts: users.filter((user) => user.role === "member").length,
      frozenAccounts: users.filter((user) => user.accountStatus === "frozen").length,
      listingsForSale: listings.filter((listing) => listing.status === "available").length,
      pendingTradeOffers: trades.filter((trade) => trade.status === "pending").length,
      publishedReviews: reviews.filter((review) => review.status === "published").length,
    },
  };
}

export function sampleAdminInvites(): { invites: FamilyInvite[]; requireInviteCode: boolean } {
  requireAdmin();
  return { invites: [...invites], requireInviteCode };
}

export function sampleSetRequireInvite(next: boolean): { requireInviteCode: boolean } {
  requireAdmin();
  requireInviteCode = next;
  return { requireInviteCode };
}

export function sampleCreateInvite(body: {
  code?: string;
  maxUses?: number | null;
  expiresAt?: string | null;
}): { invite: FamilyInvite } {
  const admin = requireAdmin();
  const code = (body.code?.trim() || `BAY-${nextInviteId}`).toUpperCase();
  const invite: FamilyInvite = {
    id: nextInviteId,
    code,
    createdByUserId: admin.id,
    createdByDisplayName: admin.displayName,
    createdAt: nowIso(),
    maxUses: body.maxUses ?? null,
    usesCount: 0,
    expiresAt: body.expiresAt ?? null,
    revokedAt: null,
  };
  nextInviteId += 1;
  invites.unshift(invite);
  return { invite };
}

export function sampleRevokeInvite(id: number): { invite: FamilyInvite } {
  requireAdmin();
  const invite = invites.find((row) => row.id === id);
  if (!invite) throw new Error("Invite not found.");
  invite.revokedAt = nowIso();
  return { invite: { ...invite } };
}

function ownedListings(userId: number) {
  return buildSampleListings()
    .map((listing) => sampleListing(listing.id))
    .filter((listing): listing is NonNullable<typeof listing> => listing != null && listing.ownerUserId === userId);
}

function memberSummary(user: User): MemberSummary {
  return {
    id: user.id,
    displayName: asAdminUser(user).displayName,
    bio: user.bio,
    role: asAdminUser(user).role,
    roleLabel: roleLabel(asAdminUser(user).role),
    coinBalance: user.coinBalance,
    carCount: ownedListings(user.id).length,
  };
}

export function sampleMembers(q?: string): { members: MemberSummary[]; q?: string | null } {
  const query = q?.trim().toLowerCase() ?? "";
  const members = allSampleUsers()
    .map(memberSummary)
    .filter((member) => !query || member.displayName.toLowerCase().includes(query));
  return { members, q: q ?? null };
}

function toMemberCar(listing: NonNullable<ReturnType<typeof sampleListing>>): MemberProfileCar {
  return {
    id: listing.id,
    make: listing.make,
    model: listing.model,
    trimName: listing.trimName,
    bodyType: listing.bodyType,
    bhp: listing.bhp,
    topSpeedMph: listing.topSpeedMph,
    zeroToSixtySecs: listing.zeroToSixtySecs,
    year: listing.year,
    colour: listing.colour,
    status: listing.status,
    coinPrice: listing.coinPrice,
  };
}

export function sampleMemberProfile(id: number): {
  member: MemberSummary;
  cars: MemberProfileCar[];
  showcase: MemberProfileCar | null;
  showcaseSource: ShowcaseSource | null;
  showcaseListingId: number | null;
} {
  const user = findSampleUser(id);
  if (!user) throw new Error("Member not found.");
  const cars = ownedListings(id).map(toMemberCar);
  const pinnedId = showcaseByUser.get(id) ?? null;
  const pinned = pinnedId != null ? cars.find((car) => car.id === pinnedId) ?? null : null;
  const showcase = pinned ?? [...cars].sort((a, b) => b.coinPrice - a.coinPrice || a.id - b.id)[0] ?? null;
  return {
    member: memberSummary(user),
    cars,
    showcase,
    showcaseSource: showcase ? (pinned ? "pinned" : "highest_value") : null,
    showcaseListingId: showcase?.id ?? null,
  };
}

export function sampleGift(
  memberId: number,
  input: { amount: number; note?: string },
): {
  ok: true;
  amount: number;
  senderBalance: number;
  receiverBalance: number;
  receiver: { id: number; displayName: string; coinBalance: number };
} {
  const sender = requireUser();
  const receiver = findSampleUser(memberId);
  if (!receiver) throw new Error("Member not found.");
  const amount = Math.trunc(input.amount);
  if (!Number.isFinite(amount) || amount < 1) throw new Error("Enter a gift of at least 1 Brad Coin.");
  if (sender.id === receiver.id) throw new Error("Pick another member to gift.");
  const senderBalance = sampleDebitCoins(
    sender,
    amount,
    "gift_sent",
    input.note?.trim() || `Gift to ${receiver.displayName}`,
  );
  const receiverBalance = sampleCreditCoins(
    receiver,
    amount,
    "gift_received",
    input.note?.trim() || `Gift from ${sender.displayName}`,
    null,
  );
  rememberBalance(sender, senderBalance);
  rememberBalance(receiver, receiverBalance);
  return {
    ok: true,
    amount,
    senderBalance,
    receiverBalance,
    receiver: { id: receiver.id, displayName: receiver.displayName, coinBalance: receiverBalance },
  };
}

export function sampleActivity(_limit = 30): { items: ActivityItem[] } {
  return { items: [] };
}

function highlightCar(userId: number): LeaderboardEntry["highlightCar"] {
  const best = [...ownedListings(userId)].sort((a, b) => b.coinPrice - a.coinPrice || a.id - b.id)[0];
  if (!best) return null;
  return {
    id: best.id,
    make: best.make,
    model: best.model,
    trimName: best.trimName,
    bodyType: best.bodyType,
    colour: best.colour,
    coinPrice: best.coinPrice,
    bhp: best.bhp,
    topSpeedMph: best.topSpeedMph,
    zeroToSixtySecs: best.zeroToSixtySecs,
  };
}

export function sampleLeaderboard(): { entries: LeaderboardEntry[]; weeklyCup: WeeklyCupSnapshot } {
  const entries = [...allSampleUsers()]
    .sort((a, b) => b.coinBalance - a.coinBalance || a.id - b.id)
    .map((user, index) => ({
      rank: index + 1,
      id: user.id,
      displayName: asAdminUser(user).displayName,
      bio: user.bio,
      role: asAdminUser(user).role,
      roleLabel: roleLabel(asAdminUser(user).role),
      coinBalance: user.coinBalance,
      topTrumpsWins: matches.filter((match) => match.result === "win" && match.youWere === "challenger").length,
      highlightCar: highlightCar(user.id),
    }));
  return { entries, weeklyCup: sampleWeeklyCup() };
}

export function sampleWeeklyCup(): WeeklyCupSnapshot {
  return {
    timezone: "Europe/London",
    weekKey: "sample",
    weekStart: nowIso(),
    weekEnd: nowIso(),
    prizeAmount: 100,
    standings: [],
    previousAward: {
      weekKey: "sample-prev",
      winnerUserId: null,
      displayName: null,
      wins: 0,
      prizeAmount: 100,
      alreadyAwarded: false,
    },
  };
}

export function sampleFavourites(): { cars: FavouriteCar[] } {
  const user = requireUser();
  const ids = favouritesByUser.get(user.id) ?? new Set<number>();
  const cars: FavouriteCar[] = [];
  for (const id of ids) {
    const listing = sampleListing(id);
    if (!listing) continue;
    cars.push({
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
      ownerUserId: listing.ownerUserId,
      ownerLabel: listing.ownerLabel,
      garageName: listing.garageName,
      garageCity: listing.garageCity,
      favouritedAt: nowIso(),
    });
  }
  return { cars };
}

export function sampleFavouriteCount(): { count: number } {
  const user = loadSampleSession()?.user;
  if (!user) return { count: 0 };
  return { count: favouritesByUser.get(user.id)?.size ?? 0 };
}

export function sampleFavouriteStatus(id: number): { favourited: boolean } {
  const user = loadSampleSession()?.user;
  if (!user) return { favourited: false };
  return { favourited: Boolean(favouritesByUser.get(user.id)?.has(id)) };
}

export function sampleSaveFavourite(id: number): { ok: boolean; favourited: true } {
  const user = requireUser();
  const set = favouritesByUser.get(user.id) ?? new Set<number>();
  set.add(id);
  favouritesByUser.set(user.id, set);
  return { ok: true, favourited: true };
}

export function sampleRemoveFavourite(id: number): { ok: boolean; favourited: false } {
  const user = requireUser();
  favouritesByUser.get(user.id)?.delete(id);
  return { ok: true, favourited: false };
}

export function sampleSellListing(
  id: number,
  coinPrice: number,
  colour?: string,
): { ok: boolean; listingId: number; coinPrice: number; colour?: string; status: "available" } {
  const user = requireUser();
  const listing = sampleListing(id);
  if (!listing || listing.ownerUserId !== user.id) throw new Error("You can only list a car you own.");
  patchSampleListing(id, {
    status: "available",
    coinPrice,
    colour: colour ?? listing.colour,
    ownerLabel: user.displayName,
    ownerUserId: user.id,
  });
  return { ok: true, listingId: id, coinPrice, colour, status: "available" };
}

export function sampleUnlistListing(id: number): { ok: boolean; listingId: number; status: "owned" } {
  const user = requireUser();
  const listing = sampleListing(id);
  if (!listing || listing.ownerUserId !== user.id) throw new Error("You can only unlist a car you own.");
  patchSampleListing(id, { status: "owned" });
  return { ok: true, listingId: id, status: "owned" };
}

export function sampleUpdateListingPrice(
  id: number,
  coinPrice: number,
): { ok: boolean; listingId: number; coinPrice: number; status: "available" } {
  const user = requireUser();
  const listing = sampleListing(id);
  if (!listing || listing.status !== "available" || listing.ownerUserId !== user.id) {
    throw new Error("This car is not for sale.");
  }
  patchSampleListing(id, { coinPrice });
  return { ok: true, listingId: id, coinPrice, status: "available" };
}

export function sampleUpdateListingPaint(
  id: number,
  colour: string,
): { ok: boolean; listingId: number; colour: string; status: "available" } {
  const user = requireUser();
  const listing = sampleListing(id);
  if (!listing || listing.status !== "available" || listing.ownerUserId !== user.id) {
    throw new Error("This car is not for sale.");
  }
  patchSampleListing(id, { colour });
  return { ok: true, listingId: id, colour, status: "available" };
}

export function sampleShowcase(
  listingId: number | null,
): { ok: boolean; showcaseListingId: number | null } {
  const user = requireUser();
  if (listingId != null) {
    const listing = sampleListing(listingId);
    if (!listing || listing.ownerUserId !== user.id) {
      throw new Error("Pick a car you own.");
    }
  }
  showcaseByUser.set(user.id, listingId);
  return { ok: true, showcaseListingId: listingId };
}

export function sampleTopTrumpsCategories(): {
  categories: Array<{ id: TopTrumpsCategory; label: string; direction: "higher" | "lower" }>;
  rewards: { win: number; play: number };
  streakMilestones: Array<{ streak: number; coins: number }>;
} {
  return {
    categories: [
      { id: "bhp", label: "Power", direction: "higher" },
      { id: "top_speed_mph", label: "Top speed", direction: "higher" },
      { id: "zero_to_sixty_secs", label: "0–60", direction: "lower" },
    ],
    rewards: { win: WIN_COINS, play: PLAY_COINS },
    streakMilestones: [
      { streak: 3, coins: 15 },
      { streak: 7, coins: 50 },
    ],
  };
}

export function sampleTopTrumpsStreak(): { streak: number; milestones: Array<{ streak: number; coins: number }> } {
  requireUser();
  return { streak: 0, milestones: [{ streak: 3, coins: 15 }, { streak: 7, coins: 50 }] };
}

export function sampleTopTrumpsHistory(limit = 40): { matches: MatchHistoryItem[] } {
  requireUser();
  return { matches: matches.slice(0, Math.max(1, limit)) };
}

function cardValue(car: { bhp: number; topSpeedMph: number; zeroToSixtySecs: number }, category: TopTrumpsCategory): number {
  if (category === "bhp") return car.bhp;
  if (category === "top_speed_mph") return car.topSpeedMph;
  return car.zeroToSixtySecs;
}

function decideWinner(
  category: TopTrumpsCategory,
  challengerValue: number,
  opponentValue: number,
): "challenger" | "opponent" | "draw" {
  if (challengerValue === opponentValue) return "draw";
  if (category === "zero_to_sixty_secs") {
    return challengerValue < opponentValue ? "challenger" : "opponent";
  }
  return challengerValue > opponentValue ? "challenger" : "opponent";
}

function visualFromListing(listing: NonNullable<ReturnType<typeof sampleListing>>): TopTrumpsCardVisual {
  return {
    make: listing.make,
    model: listing.model,
    trimName: listing.trimName,
    bodyType: listing.bodyType,
    colour: listing.colour,
    year: listing.year,
  };
}

export function samplePlayHouse(input: {
  listingId: number;
  category: TopTrumpsCategory;
}): {
  match: {
    id: number;
    winner: "challenger" | "opponent" | "draw";
    coinReward: number;
    challengerValue: number;
    opponentValue: number;
    category: TopTrumpsCategory;
    challenger: TopTrumpsCardVisual;
    opponent: TopTrumpsCardVisual;
  };
  balance: number;
  winStreak: WinStreakResult;
} {
  const user = requireUser();
  const mine = sampleListing(input.listingId);
  if (!mine || mine.ownerUserId !== user.id) throw new Error("Pick a car you own.");
  const house = SEED_CAR_MODELS[housePick % SEED_CAR_MODELS.length];
  housePick += 1;
  if (!house) throw new Error("No house cards available.");
  const challengerValue = cardValue(mine, input.category);
  const opponentValue = cardValue(house, input.category);
  const winner = decideWinner(input.category, challengerValue, opponentValue);
  const coinReward = winner === "challenger" ? WIN_COINS : PLAY_COINS;
  const balance = sampleCreditCoins(user, coinReward, "play_reward", `Top Trumps vs house (${input.category})`, mine.id);
  rememberBalance(user, balance);
  const opponent: TopTrumpsCardVisual = {
    make: house.make,
    model: house.model,
    trimName: house.trimName,
    bodyType: house.bodyType,
    colour: "Studio White",
    year: house.classicYear ?? null,
  };
  matches.unshift({
    id: nextMatchId,
    mode: "house",
    category: input.category,
    createdAt: nowIso(),
    opponentName: "House",
    opponentUserId: null,
    yourCar: { listingId: mine.id, make: mine.make, model: mine.model, trimName: mine.trimName, value: challengerValue },
    theirCar: { listingId: null, make: house.make, model: house.model, trimName: house.trimName, value: opponentValue },
    result: winner === "challenger" ? "win" : winner === "draw" ? "draw" : "loss",
    coinReward,
    youWere: "challenger",
  });
  nextMatchId += 1;
  return {
    match: {
      id: nextMatchId - 1,
      winner,
      coinReward,
      challengerValue,
      opponentValue,
      category: input.category,
      challenger: visualFromListing(mine),
      opponent,
    },
    balance,
    winStreak: { current: winner === "challenger" ? 1 : 0, bonusAwarded: 0 },
  };
}

export function samplePlayPvp(input: {
  listingId: number;
  opponentListingId: number;
  category: TopTrumpsCategory;
}): {
  match: {
    id: number;
    winner: "challenger" | "opponent" | "draw";
    coinReward: number;
    challengerValue: number;
    opponentValue: number;
    category: TopTrumpsCategory;
    challenger: TopTrumpsCardVisual;
    opponent: TopTrumpsCardVisual & { userId: number };
  };
  balance: number;
  winStreak: WinStreakResult;
} {
  const user = requireUser();
  const mine = sampleListing(input.listingId);
  const theirs = sampleListing(input.opponentListingId);
  if (!mine || mine.ownerUserId !== user.id) throw new Error("Pick a car you own.");
  if (!theirs || theirs.ownerUserId == null || theirs.ownerUserId === user.id) {
    throw new Error("Pick another member’s car.");
  }
  const opponent = findSampleUser(theirs.ownerUserId);
  if (!opponent) throw new Error("That member is not in the sample bay.");
  const challengerValue = cardValue(mine, input.category);
  const opponentValue = cardValue(theirs, input.category);
  const winner = decideWinner(input.category, challengerValue, opponentValue);
  const coinReward = winner === "challenger" ? WIN_COINS : PLAY_COINS;
  const balance = sampleCreditCoins(user, coinReward, "play_reward", `Top Trumps vs ${opponent.displayName} (${input.category})`, mine.id);
  rememberBalance(user, balance);
  matches.unshift({
    id: nextMatchId,
    mode: "pvp",
    category: input.category,
    createdAt: nowIso(),
    opponentName: opponent.displayName,
    opponentUserId: opponent.id,
    yourCar: { listingId: mine.id, make: mine.make, model: mine.model, trimName: mine.trimName, value: challengerValue },
    theirCar: { listingId: theirs.id, make: theirs.make, model: theirs.model, trimName: theirs.trimName, value: opponentValue },
    result: winner === "challenger" ? "win" : winner === "draw" ? "draw" : "loss",
    coinReward,
    youWere: "challenger",
  });
  nextMatchId += 1;
  return {
    match: {
      id: nextMatchId - 1,
      winner,
      coinReward,
      challengerValue,
      opponentValue,
      category: input.category,
      challenger: visualFromListing(mine),
      opponent: { ...visualFromListing(theirs), userId: opponent.id },
    },
    balance,
    winStreak: { current: winner === "challenger" ? 1 : 0, bonusAwarded: 0 },
  };
}

export function sampleMemberCards(ownerUserId?: number): { cards: MemberCard[] } {
  const owners = ownerUserId != null ? allSampleUsers().filter((user) => user.id === ownerUserId) : allSampleUsers();
  const cards: MemberCard[] = [];
  for (const owner of owners) {
    for (const listing of ownedListings(owner.id)) {
      cards.push({
        id: listing.id,
        ownerUserId: owner.id,
        ownerDisplayName: owner.displayName,
        make: listing.make,
        model: listing.model,
        trimName: listing.trimName,
        bodyType: listing.bodyType,
        bhp: listing.bhp,
        topSpeedMph: listing.topSpeedMph,
        zeroToSixtySecs: listing.zeroToSixtySecs,
        year: listing.year,
        colour: listing.colour,
      });
    }
  }
  return { cards };
}

export function sampleTrades(): { trades: TradeRow[] } {
  const user = requireUser();
  return { trades: trades.filter((trade) => trade.fromUserId === user.id || trade.toUserId === user.id) };
}

export function sampleTradeInboxCount(): { pendingIncoming: number } {
  const user = loadSampleSession()?.user;
  if (!user) return { pendingIncoming: 0 };
  return {
    pendingIncoming: trades.filter((trade) => trade.status === "pending" && trade.toUserId === user.id).length,
  };
}

export function sampleCreateTrade(input: {
  offerListingId: number;
  requestListingId: number;
}): { trade: { id: number; status: string } } {
  const from = requireUser();
  const offer = sampleListing(input.offerListingId);
  const request = sampleListing(input.requestListingId);
  if (!offer || offer.ownerUserId !== from.id) throw new Error("Offer a car you own.");
  if (!request || request.ownerUserId == null || request.ownerUserId === from.id) {
    throw new Error("Ask for another member’s car.");
  }
  const to = findSampleUser(request.ownerUserId);
  if (!to) throw new Error("Could not start that trade.");
  const trade: TradeRow = {
    id: nextTradeId,
    status: "pending",
    fromUserId: from.id,
    toUserId: to.id,
    offerListingId: offer.id,
    requestListingId: request.id,
    fromDisplayName: from.displayName,
    toDisplayName: to.displayName,
    offerMake: offer.make,
    offerModel: offer.model,
    offerTrimName: offer.trimName,
    offerBodyType: offer.bodyType,
    offerColour: offer.colour,
    offerYear: offer.year,
    requestMake: request.make,
    requestModel: request.model,
    requestTrimName: request.trimName,
    requestBodyType: request.bodyType,
    requestColour: request.colour,
    requestYear: request.year,
    createdAt: nowIso(),
  };
  nextTradeId += 1;
  trades.unshift(trade);
  return { trade: { id: trade.id, status: trade.status } };
}

function setTradeStatus(id: number, status: TradeRow["status"]): { ok: boolean } {
  requireUser();
  const trade = trades.find((row) => row.id === id);
  if (!trade) throw new Error("Trade not found.");
  if (status === "accepted") {
    const offer = sampleListing(trade.offerListingId);
    const request = sampleListing(trade.requestListingId);
    const from = findSampleUser(trade.fromUserId);
    const to = findSampleUser(trade.toUserId);
    if (offer && request && from && to) {
      patchSampleListing(offer.id, { ownerUserId: to.id, ownerLabel: to.displayName, status: "owned" });
      patchSampleListing(request.id, { ownerUserId: from.id, ownerLabel: from.displayName, status: "owned" });
    }
  }
  trade.status = status;
  return { ok: true };
}

export function sampleAcceptTrade(id: number): { ok: boolean } {
  return setTradeStatus(id, "accepted");
}
export function sampleDeclineTrade(id: number): { ok: boolean } {
  return setTradeStatus(id, "declined");
}
export function sampleCancelTrade(id: number): { ok: boolean } {
  return setTradeStatus(id, "cancelled");
}

export function sampleCompletedTrades(limit = 40): { trades: CompletedTrade[] } {
  const user = requireUser();
  const rows = trades
    .filter((trade) => trade.status !== "pending" && (trade.fromUserId === user.id || trade.toUserId === user.id))
    .slice(0, Math.max(1, limit))
    .map((trade) => {
      const youWere = trade.fromUserId === user.id ? "offerer" : "receiver";
      const youGave = youWere === "offerer"
        ? { listingId: trade.offerListingId, make: trade.offerMake, model: trade.offerModel, trimName: trade.offerTrimName }
        : { listingId: trade.requestListingId, make: trade.requestMake, model: trade.requestModel, trimName: trade.requestTrimName };
      const youGot = youWere === "offerer"
        ? { listingId: trade.requestListingId, make: trade.requestMake, model: trade.requestModel, trimName: trade.requestTrimName }
        : { listingId: trade.offerListingId, make: trade.offerMake, model: trade.offerModel, trimName: trade.offerTrimName };
      const theirCarListingId = youGave.listingId;
      const theirCar = sampleListing(theirCarListingId);
      return {
        id: trade.id,
        status: trade.status as CompletedTrade["status"],
        resolvedAt: nowIso(),
        counterpartyName: youWere === "offerer" ? trade.toDisplayName : trade.fromDisplayName,
        counterpartyUserId: youWere === "offerer" ? trade.toUserId : trade.fromUserId,
        theirCarListingId,
        theirCarAvailable: Boolean(theirCar && theirCar.ownerUserId === (youWere === "offerer" ? trade.toUserId : trade.fromUserId)),
        youGave,
        youGot,
        youWere,
      } satisfies CompletedTrade;
    });
  return { trades: rows };
}

export function sampleReviews(
  all = false,
  limit?: number,
  type?: ReviewType | "all",
): { reviews: ReviewSummary[] } {
  let rows = all ? [...reviews] : reviews.filter((review) => review.status === "published");
  if (type === "review" || type === "drag_race") {
    rows = rows.filter((review) => review.type === type);
  }
  if (limit != null && Number.isFinite(limit)) rows = rows.slice(0, Math.max(0, limit));
  return { reviews: rows };
}

export function sampleReview(id: number): { review: ReviewSummary } {
  const review = reviews.find((row) => row.id === id);
  if (!review) throw new Error("Review not found.");
  return { review };
}

export function sampleReviewModels(): { models: ReviewCarModel[] } {
  return {
    models: SEED_CAR_MODELS.map((model, index) => ({
      id: index + 1,
      make: model.make,
      model: model.model,
      trimName: model.trimName,
      bodyType: model.bodyType,
      colour: "Studio White",
      label: `${model.make} ${model.model} ${model.trimName}`,
    })),
  };
}

export function sampleCueCards(
  carModelId: number,
  carModelBId?: number,
): {
  type: ReviewType;
  car: { id: number; make: string; model: string; trimName: string };
  carB: { id: number; make: string; model: string; trimName: string } | null;
  cueCards: CueCard[];
} {
  const models = sampleReviewModels().models;
  const car = models.find((row) => row.id === carModelId) ?? models[0];
  if (!car) throw new Error("Pick a car model.");
  const carB = carModelBId != null ? models.find((row) => row.id === carModelBId) ?? null : null;
  return {
    type: carB ? "drag_race" : "review",
    car: { id: car.id, make: car.make, model: car.model, trimName: car.trimName },
    carB: carB ? { id: carB.id, make: carB.make, model: carB.model, trimName: carB.trimName } : null,
    cueCards: CUE_CARDS,
  };
}

export function sampleFeaturedReview(): { review: ReviewSummary | null } {
  return { review: reviews.find((review) => review.featured && review.status === "published") ?? null };
}

export function samplePublishReview(input: {
  type?: ReviewType;
  carModelId: number;
  carModelBId?: number;
  title: string;
}): { review: ReviewSummary } {
  const user = requireUser();
  const models = sampleReviewModels().models;
  const model = models.find((row) => row.id === input.carModelId) ?? models[0];
  if (!model) throw new Error("Pick a car model.");
  const modelB = input.carModelBId != null ? models.find((row) => row.id === input.carModelBId) ?? null : null;
  const toCar = (row: ReviewCarModel) => ({
    id: row.id,
    make: row.make,
    model: row.model,
    trimName: row.trimName,
    bodyType: row.bodyType,
    colour: row.colour,
    bhp: 0,
    topSpeedMph: 0,
    zeroToSixtySecs: 0,
    listingId: null,
    listingYear: null,
    listingCoinPrice: null,
  });
  const review: ReviewSummary = {
    id: nextReviewId,
    type: input.type ?? "review",
    title: input.title,
    status: "published",
    createdAt: nowIso(),
    publisher: { id: user.id, displayName: user.displayName },
    car: toCar(model),
    carB: modelB ? toCar(modelB) : null,
    cueCards: CUE_CARDS,
    videoUrl: "",
    mimeType: "video/webm",
    likeCount: 0,
    likedByMe: false,
    featured: false,
  };
  nextReviewId += 1;
  reviews.unshift(review);
  return { review };
}

export function sampleUnpublishReview(id: number): { ok: boolean; status: string } {
  requireAdmin();
  const review = reviews.find((row) => row.id === id);
  if (!review) throw new Error("Review not found.");
  review.status = "unpublished";
  review.featured = false;
  return { ok: true, status: "unpublished" };
}

export function sampleLikeReview(id: number, liked: boolean): { ok: boolean; liked: boolean; likeCount: number } {
  requireUser();
  const review = reviews.find((row) => row.id === id);
  if (!review) throw new Error("Review not found.");
  if (review.likedByMe !== liked) {
    review.likedByMe = liked;
    review.likeCount = Math.max(0, review.likeCount + (liked ? 1 : -1));
  }
  return { ok: true, liked, likeCount: review.likeCount };
}

export function sampleFeatureReview(id: number, featured: boolean): { ok: boolean; review: ReviewSummary | null } {
  requireAdmin();
  for (const review of reviews) review.featured = featured && review.id === id;
  const review = reviews.find((row) => row.id === id) ?? null;
  if (featured && !review) throw new Error("Review not found.");
  return { ok: true, review: featured ? review : null };
}
