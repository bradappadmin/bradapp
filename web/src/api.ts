import type { CarFilters, ListingDetail, ListingSummary, SearchQuery } from "./cars";
import {
  sampleBayDashboardStats,
  sampleCarFilters,
  sampleListing,
  sampleModels,
  searchSampleCars,
} from "./catalogue-seed";
import {
  clearSampleSession,
  loadSampleSession,
  sampleSignIn,
  sampleSignUp,
  updateSampleProfile,
} from "./sample-auth";
import {
  sampleAcceptTrade,
  sampleActivity,
  sampleAdminCarModels,
  sampleAdminCoinAdjustments,
  sampleAdminGarages,
  sampleAdminInvites,
  sampleAdminListings,
  sampleAdminStats,
  sampleAdminUsers,
  sampleAdjustAdminCoins,
  sampleCancelTrade,
  sampleClaimDailyBonus,
  sampleChangePassword,
  sampleCompletedTrades,
  sampleCreateInvite,
  sampleCreateTrade,
  sampleCueCards,
  sampleDailyBonus,
  sampleDeclineTrade,
  sampleFavouriteCount,
  sampleFavouriteStatus,
  sampleFavourites,
  sampleFeaturedReview,
  sampleFeatureReview,
  sampleGift,
  sampleLeaderboard,
  sampleLikeReview,
  sampleMemberCards,
  sampleMemberProfile,
  sampleMembers,
  samplePatchAdminCarModel,
  samplePatchAdminGarage,
  samplePatchAdminListing,
  sampleDeleteAdminUser,
  samplePatchAdminUser,
  samplePlayHouse,
  samplePlayPvp,
  samplePublishReview,
  sampleRemoveFavourite,
  sampleReview,
  sampleReviewModels,
  sampleReviews,
  sampleRevokeInvite,
  sampleSaveFavourite,
  sampleSellListing,
  sampleSetRequireInvite,
  sampleShowcase,
  sampleSignupOptions,
  sampleTopTrumpsCategories,
  sampleTopTrumpsHistory,
  sampleTopTrumpsStreak,
  sampleTrades,
  sampleTradeInboxCount,
  sampleUnlistListing,
  sampleUnpublishReview,
  sampleUpdateListingPaint,
  sampleUpdateListingPrice,
  sampleWeeklyCup,
} from "./sample-bay";
import {
  sampleBayGameHistory,
  sampleBayGamesStatus,
  sampleFinishBayGame,
  sampleStartBayGame,
  type BayGameFinish,
  type BayGameStart,
} from "./sample-games";
import {
  sampleBuyListing,
  sampleGarage,
  sampleLedger,
  samplePurchaseHistory,
  sampleSoldHistory,
  sampleWallet,
} from "./sample-trade";
import { hydrateSampleBay, persistSampleBay } from "./sample-persist";
import type { User } from "./types";

const API_BASE = import.meta.env.VITE_API_URL ?? "";

type ApiErrorBody = {
  error?: string;
  message?: string;
};

/** Whether the last catalogue read came from the live API or embedded sample stock. */
export type CatalogueSource = "api" | "sample";

let lastCatalogueSource: CatalogueSource = "api";

export function getCatalogueSource(): CatalogueSource {
  return lastCatalogueSource;
}

type ParsedFetch = {
  ok: boolean;
  status: number;
  body: unknown;
};

async function parseFetch(path: string, init?: RequestInit): Promise<ParsedFetch> {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  let body: unknown = null;
  const text = await response.text();
  if (text) {
    try {
      body = JSON.parse(text) as unknown;
    } catch {
      body = null;
    }
  }

  return { ok: response.ok, status: response.status, body };
}

function isJsonObject(body: unknown): body is Record<string, unknown> {
  return body != null && typeof body === "object";
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const { ok, body } = await parseFetch(path, init);

  if (!ok) {
    const err = (isJsonObject(body) ? body : {}) as ApiErrorBody;
    throw new Error(err.message ?? "Request failed");
  }

  if (!isJsonObject(body)) {
    throw new Error("Request failed");
  }

  return body as T;
}

/** Live API reachable with a real JSON body; otherwise treat as static-host miss. */
type AuthAttempt<T> =
  | { kind: "ok"; data: T }
  | { kind: "reject"; message: string }
  | { kind: "unreachable" };

async function attemptAuthRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<AuthAttempt<T>> {
  try {
    const { ok, status, body } = await parseFetch(path, init);
    // Static publish hosts often answer API POSTs with 405 / SPA HTML — no live API.
    // Also treat gateway / not-implemented as unreachable so signup can use sample bay.
    if (
      status === 404 ||
      status === 405 ||
      status === 500 ||
      status === 501 ||
      status === 502 ||
      status === 503 ||
      !isJsonObject(body)
    ) {
      // 500 with a JSON body is a live API error; empty/plain 500 is a static
      // host or Vite proxy miss (API not running).
      if (status === 500 && isJsonObject(body)) {
        const err = body as ApiErrorBody;
        return { kind: "reject", message: err.message ?? err.error ?? "Request failed" };
      }
      return { kind: "unreachable" };
    }
    if (!ok) {
      const err = body as ApiErrorBody;
      const message = err.message ?? err.error ?? "Request failed";
      // Some static hosts return a JSON shell with Method Not Allowed wording.
      if (/method not allowed|405/i.test(message)) {
        return { kind: "unreachable" };
      }
      return { kind: "reject", message };
    }
    return { kind: "ok", data: body as T };
  } catch {
    return { kind: "unreachable" };
  }
}

/**
 * Catalogue GETs: prefer the live API, fall back to embedded sample stock when the
 * host has no MySQL/API (static publish-app) or the request fails.
 * Static SPA hosts often rewrite unknown paths to index.html with HTTP 200 — treat
 * non-object JSON as failure so we still show the sample bay.
 */
async function catalogueRequest<T>(path: string, sample: () => T): Promise<T> {
  try {
    const data = await request<T>(path);
    if (data == null || typeof data !== "object") {
      throw new Error("invalid catalogue response");
    }
    lastCatalogueSource = "api";
    return data;
  } catch {
    lastCatalogueSource = "sample";
    return sample();
  }
}

export async function signUp(input: {
  email: string;
  password: string;
  displayName: string;
  inviteCode?: string;
}): Promise<{ user: User; dailyLogin?: DailyLoginStatus }> {
  await hydrateSampleBay();
  const attempt = await attemptAuthRequest<{ user: User; dailyLogin?: DailyLoginStatus }>(
    "/auth/signup",
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
  if (attempt.kind === "ok") {
    clearSampleSession();
    return attempt.data;
  }
  if (attempt.kind === "reject") {
    throw new Error(attempt.message);
  }
  // Static publish / no API — sample member persisted in this browser.
  const created = sampleSignUp(input);
  await persistSampleBay();
  return created;
}

export function fetchSignupOptions(): Promise<{ requireInviteCode: boolean }> {
  return bayRequest("/auth/signup-options", undefined, () => sampleSignupOptions(), { public: true });
}

export type DailyLoginStreakMilestone = { streak: number; coins: number };

export type DailyLoginStatus = {
  amount: number;
  claimDate: string;
  claimedToday: boolean;
  claimedJustNow: boolean;
  balance: number;
  /** Consecutive London login days; older clients may omit until refreshed. */
  streak?: number;
  streakBonusAwarded?: number;
  streakMilestones?: DailyLoginStreakMilestone[];
};

export async function signIn(input: {
  email: string;
  password: string;
}): Promise<{ user: User; dailyLogin?: DailyLoginStatus }> {
  await hydrateSampleBay();
  const attempt = await attemptAuthRequest<{ user: User; dailyLogin?: DailyLoginStatus }>(
    "/auth/signin",
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
  if (attempt.kind === "ok") {
    clearSampleSession();
    return attempt.data;
  }
  if (attempt.kind === "reject") {
    throw new Error(attempt.message);
  }
  // Static publish / no API — reopen a persisted sample member or Brad.
  const signed = sampleSignIn(input.email, input.password);
  await persistSampleBay();
  return signed;
}

export async function signOut(): Promise<{ ok: boolean }> {
  await hydrateSampleBay();
  clearSampleSession();
  await persistSampleBay();
  const attempt = await attemptAuthRequest<{ ok: boolean }>("/auth/signout", {
    method: "POST",
  });
  if (attempt.kind === "ok") return attempt.data;
  return { ok: true };
}

export async function fetchMe(): Promise<{ user: User; dailyLogin: DailyLoginStatus }> {
  await hydrateSampleBay();
  const attempt = await attemptAuthRequest<{ user: User; dailyLogin: DailyLoginStatus }>(
    "/auth/me",
  );
  if (attempt.kind === "ok") {
    clearSampleSession();
    return attempt.data;
  }
  const sample = loadSampleSession();
  if (sample) return sample;
  throw new Error(attempt.kind === "reject" ? attempt.message : "Request failed");
}

export function fetchDailyBonus(): Promise<{ dailyLogin: DailyLoginStatus }> {
  return bayRequest("/auth/daily-bonus", undefined, () => sampleDailyBonus());
}

export function changePassword(input: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<{ ok: boolean }> {
  return bayRequest("/auth/change-password", {
    method: "POST",
    body: JSON.stringify(input),
  }, () => sampleChangePassword());
}

export const BIO_MAX_LENGTH = 160;

export function updateProfile(input: {
  displayName: string;
  bio?: string;
}): Promise<{ user: User }> {
  return bayRequest("/auth/profile", {
    method: "PATCH",
    body: JSON.stringify(input),
  }, () => ({ user: updateSampleProfile(input) }));
}

export type ActivityKind = "purchase" | "sale" | "trade" | "top_trumps" | "review" | "gift";

/** Primary car on a family activity row (studio photo / SVG fallback). */
export type ActivityCarVisual = {
  make: string;
  model: string;
  trimName: string;
  bodyType: string;
  colour: string;
};

export type ActivityItem = {
  id: string;
  kind: ActivityKind;
  createdAt: string;
  summary: string;
  /** Member display name for the primary actor. */
  actorName: string;
  /** Actor user id for Open member → /members/:id when known. */
  actorUserId: number | null;
  href: string | null;
  car: ActivityCarVisual | null;
  /** Catalogue listing for Open car → /cars/:id when known. */
  listingId: number | null;
};

export function fetchActivity(limit = 30): Promise<{ items: ActivityItem[] }> {
  return bayRequest(`/activity?limit=${limit}`, undefined, () => sampleActivity(limit), { public: true });
}

/** Highest-value owned/available listing; ties → lowest listing id. */
export type LeaderboardHighlightCar = {
  id: number;
  make: string;
  model: string;
  trimName: string;
  bodyType: string;
  colour: string;
  coinPrice: number;
  bhp: number;
  topSpeedMph: number;
  zeroToSixtySecs: number;
};

export type LeaderboardEntry = {
  rank: number;
  id: number;
  displayName: string;
  bio: string | null;
  role: "super_admin" | "admin" | "member";
  roleLabel: string;
  coinBalance: number;
  topTrumpsWins: number;
  highlightCar: LeaderboardHighlightCar | null;
};

export type WeeklyCupStanding = {
  userId: number;
  displayName: string;
  wins: number;
  rank: number;
};

export type WeeklyCupSnapshot = {
  timezone: string;
  weekKey: string;
  weekStart: string;
  weekEnd: string;
  prizeAmount: number;
  standings: WeeklyCupStanding[];
  previousAward: {
    weekKey: string;
    winnerUserId: number | null;
    displayName: string | null;
    wins: number;
    prizeAmount: number;
    alreadyAwarded: boolean;
  };
};

export function fetchLeaderboard(): Promise<{
  entries: LeaderboardEntry[];
  weeklyCup: WeeklyCupSnapshot;
}> {
  return bayRequest("/leaderboard", undefined, () => sampleLeaderboard(), { public: true });
}

export function fetchWeeklyCup(): Promise<WeeklyCupSnapshot> {
  return bayRequest("/play/top-trumps/weekly-cup", undefined, () => sampleWeeklyCup(), { public: true });
}

export function claimDailyBonus(): Promise<{
  dailyLogin: DailyLoginStatus;
  user: User;
}> {
  return bayRequest("/auth/daily-bonus", { method: "POST" }, () => sampleClaimDailyBonus());
}

function toQuery(params: SearchQuery): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value == null || value === "") continue;
    search.set(key, String(value));
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export function fetchCarFilters(): Promise<{ filters: CarFilters }> {
  return catalogueRequest("/cars/filters", () => ({ filters: sampleCarFilters() }));
}

export type BayDashboardStats = {
  listings: number;
  makes: number;
  models: number;
  garages: number;
  classics: number;
  yearMin: number;
  yearMax: number;
};

/** Catalogue depth for the home bay dashboard (sample or live when the route exists). */
export function fetchBayDashboardStats(): Promise<BayDashboardStats> {
  return catalogueRequest("/cars/dashboard-stats", () => sampleBayDashboardStats());
}

export function searchCars(
  params: SearchQuery,
): Promise<{ total: number; limit: number; offset: number; listings: ListingSummary[] }> {
  return catalogueRequest(`/cars/search${toQuery(params)}`, () => searchSampleCars(params));
}

export function fetchListing(id: number): Promise<{ listing: ListingDetail; favourited: boolean }> {
  return catalogueRequest(`/cars/listings/${id}`, () => {
    const listing = sampleListing(id);
    if (!listing) {
      throw new Error("Listing not found.");
    }
    return { listing, favourited: sampleFavouriteStatus(id).favourited };
  });
}

export type FavouriteCar = {
  id: number;
  make: string;
  model: string;
  trimName: string;
  bodyType: string;
  bhp: number;
  topSpeedMph: number;
  zeroToSixtySecs: number;
  conditionType: "new" | "used";
  year: number;
  colour: string;
  mileage: number;
  coinPrice: number;
  status: "available" | "owned" | "sold";
  /** Member owner when the listing is owned/for sale by someone; null for bay stock. */
  ownerUserId: number | null;
  ownerLabel: string;
  garageName: string;
  garageCity: string;
  favouritedAt: string;
};

export function fetchFavourites(): Promise<{ cars: FavouriteCar[] }> {
  return bayRequest("/favourites", undefined, () => sampleFavourites());
}

export function fetchFavouriteCount(): Promise<{ count: number }> {
  return bayRequest("/favourites/count", undefined, () => sampleFavouriteCount(), { public: true });
}

export function fetchFavouriteStatus(id: number): Promise<{ favourited: boolean }> {
  return bayRequest(`/favourites/${id}`, undefined, () => sampleFavouriteStatus(id), { public: true });
}

export function saveFavourite(id: number): Promise<{ ok: boolean; favourited: true }> {
  return bayRequest(`/favourites/${id}`, { method: "POST" }, () => sampleSaveFavourite(id));
}

export function removeFavourite(id: number): Promise<{ ok: boolean; favourited: false }> {
  return bayRequest(`/favourites/${id}`, { method: "DELETE" }, () => sampleRemoveFavourite(id));
}

export function fetchModels(make?: string): Promise<{ models: string[] }> {
  return catalogueRequest(`/cars/models${toQuery({ make: make ?? "" })}`, () => ({
    models: sampleModels(make),
  }));
}

export type LedgerEntry = {
  id: number;
  delta: number;
  balanceAfter: number;
  reason:
    | "seed"
    | "purchase"
    | "sale"
    | "admin_adjust"
    | "play_reward"
    | "daily_login"
    | "tt_streak_bonus"
    | "weekly_cup"
    | "gift_sent"
    | "gift_received"
    | "login_streak_bonus";
  listingId: number | null;
  note: string;
  createdAt: string;
};

export type GarageCar = {
  id: number;
  make: string;
  model: string;
  trimName: string;
  bodyType: string;
  bhp: number;
  topSpeedMph: number;
  zeroToSixtySecs: number;
  conditionType: "new" | "used";
  year: number;
  colour: string;
  mileage: number;
  coinPrice: number;
  status: "available" | "owned" | "sold";
  ownerLabel: string;
  garageName: string;
  garageCity: string;
};

/**
 * Trade routes on a static host answer with 405 or SPA HTML. When a sample
 * session is open, fall back to the in-tab bay instead of "Request failed".
 */
async function tradeRequest<T>(
  path: string,
  init: RequestInit | undefined,
  sample: () => T,
): Promise<T> {
  return bayRequest(path, init, sample);
}

/**
 * Signed-in and public bay routes on a static host answer with SPA HTML.
 * Prefer the live JSON API; otherwise load the in-tab sample bay.
 */
async function bayRequest<T>(
  path: string,
  init: RequestInit | undefined,
  sample: () => T,
  opts?: { public?: boolean },
): Promise<T> {
  await hydrateSampleBay();
  const attempt = await attemptAuthRequest<T>(path, init);
  if (attempt.kind === "ok") return attempt.data;
  if (attempt.kind === "reject") throw new Error(attempt.message);
  if (opts?.public || loadSampleSession()) {
    const data = sample();
    await persistSampleBay();
    return data;
  }
  throw new Error("Request failed");
}

export function fetchWallet(): Promise<{ balance: number; ledger: LedgerEntry[] }> {
  return tradeRequest("/trade/wallet", undefined, () => sampleWallet());
}

export function fetchLedger(
  limit = 100,
): Promise<{ balance: number; ledger: LedgerEntry[] }> {
  const qs = new URLSearchParams({ limit: String(limit) }).toString();
  return tradeRequest(`/trade/ledger?${qs}`, undefined, () => sampleLedger(limit));
}

export function fetchGarage(): Promise<{
  cars: GarageCar[];
  totalValue: number;
  showcaseListingId: number | null;
}> {
  return tradeRequest("/trade/garage", undefined, () => sampleGarage());
}

/** Pin or unpin the public garage showcase car. Pass null to unpin. */
export function setGarageShowcase(
  listingId: number | null,
): Promise<{ ok: boolean; showcaseListingId: number | null }> {
  return bayRequest("/trade/garage/showcase", {
    method: "PUT",
    body: JSON.stringify({ listingId }),
  }, () => sampleShowcase(listingId));
}

export type SoldCar = {
  ledgerId: number;
  listingId: number;
  make: string;
  model: string;
  trimName: string;
  bodyType: string;
  colour: string;
  year: number;
  soldPrice: number;
  soldAt: string;
  buyerDisplayName: string | null;
};

export function fetchSoldHistory(): Promise<{ sales: SoldCar[] }> {
  return tradeRequest("/trade/sold", undefined, () => sampleSoldHistory());
}

export type PurchasedCar = {
  ledgerId: number;
  listingId: number;
  make: string;
  model: string;
  trimName: string;
  bodyType: string;
  colour: string;
  year: number;
  paidPrice: number;
  purchasedAt: string;
  sellerDisplayName: string | null;
};

export function fetchPurchaseHistory(): Promise<{ purchases: PurchasedCar[] }> {
  return tradeRequest("/trade/purchases", undefined, () => samplePurchaseHistory());
}

export function buyListing(id: number): Promise<{ ok: boolean; listingId: number; coinPrice: number; balance: number }> {
  return tradeRequest(`/trade/listings/${id}/buy`, { method: "POST" }, () => {
    const sample = loadSampleSession();
    if (!sample) throw new Error("Request failed");
    return sampleBuyListing(sample.user, id);
  });
}

export function sellListing(
  id: number,
  coinPrice: number,
  colour?: string,
): Promise<{
  ok: boolean;
  listingId: number;
  coinPrice: number;
  colour?: string;
  status: "available";
}> {
  return bayRequest(`/trade/listings/${id}/sell`, {
    method: "POST",
    body: JSON.stringify(colour ? { coinPrice, colour } : { coinPrice }),
  }, () => sampleSellListing(id, coinPrice, colour));
}

export function unlistListing(id: number): Promise<{ ok: boolean; listingId: number; status: "owned" }> {
  return bayRequest(`/trade/listings/${id}/unlist`, { method: "POST" }, () => sampleUnlistListing(id));
}

/** Update asking price on a for-sale listing without unlisting or changing paint. */
export function updateListingPrice(
  id: number,
  coinPrice: number,
): Promise<{ ok: boolean; listingId: number; coinPrice: number; status: "available" }> {
  return bayRequest(`/trade/listings/${id}/price`, {
    method: "POST",
    body: JSON.stringify({ coinPrice }),
  }, () => sampleUpdateListingPrice(id, coinPrice));
}

/** Update paint on a for-sale listing without unlisting or changing price. */
export function updateListingPaint(
  id: number,
  colour: string,
): Promise<{ ok: boolean; listingId: number; colour: string; status: "available" }> {
  return bayRequest(`/trade/listings/${id}/paint`, {
    method: "POST",
    body: JSON.stringify({ colour }),
  }, () => sampleUpdateListingPaint(id, colour));
}

export type TopTrumpsCategory = "bhp" | "top_speed_mph" | "zero_to_sixty_secs";

export type MemberCard = {
  id: number;
  ownerUserId: number;
  ownerDisplayName: string;
  make: string;
  model: string;
  trimName: string;
  bodyType: string;
  bhp: number;
  topSpeedMph: number;
  zeroToSixtySecs: number;
  year: number;
  colour: string;
};

export type TradeRow = {
  id: number;
  status: "pending" | "accepted" | "declined" | "cancelled";
  fromUserId: number;
  toUserId: number;
  offerListingId: number;
  requestListingId: number;
  fromDisplayName: string;
  toDisplayName: string;
  offerMake: string;
  offerModel: string;
  offerTrimName: string;
  offerBodyType: string;
  offerColour: string;
  offerYear: number;
  requestMake: string;
  requestModel: string;
  requestTrimName: string;
  requestBodyType: string;
  requestColour: string;
  requestYear: number;
  createdAt: string;
};

export type StreakMilestone = { streak: number; coins: number };

export function fetchTopTrumpsCategories(): Promise<{
  categories: Array<{ id: TopTrumpsCategory; label: string; direction: "higher" | "lower" }>;
  rewards: { win: number; play: number };
  streakMilestones?: StreakMilestone[];
}> {
  return bayRequest("/play/top-trumps/categories", undefined, () => sampleTopTrumpsCategories(), { public: true });
}

export function fetchTopTrumpsStreak(): Promise<{
  streak: number;
  milestones: StreakMilestone[];
}> {
  return bayRequest("/play/top-trumps/streak", undefined, () => sampleTopTrumpsStreak());
}

export type WinStreakResult = {
  current: number;
  bonusAwarded: number;
};

export type MatchHistoryCar = {
  listingId: number | null;
  make: string;
  model: string;
  trimName: string;
  value: number;
};

export type MatchHistoryItem = {
  id: number;
  mode: "house" | "pvp";
  category: TopTrumpsCategory;
  createdAt: string;
  opponentName: string;
  /** Other member for PvP rematch deep-links; null for house. */
  opponentUserId: number | null;
  yourCar: MatchHistoryCar;
  theirCar: MatchHistoryCar;
  result: "win" | "loss" | "draw";
  coinReward: number;
  youWere: "challenger" | "opponent";
};

export function fetchTopTrumpsHistory(
  limit = 40,
): Promise<{ matches: MatchHistoryItem[] }> {
  const qs = new URLSearchParams({ limit: String(limit) }).toString();
  return bayRequest(`/play/top-trumps/history?${qs}`, undefined, () => sampleTopTrumpsHistory(limit));
}

export type TopTrumpsCardVisual = {
  make: string;
  model: string;
  trimName: string;
  bodyType: string;
  colour: string;
  year: number | null;
};

export function playTopTrumpsHouse(input: {
  listingId: number;
  category: TopTrumpsCategory;
}): Promise<{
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
}> {
  return bayRequest("/play/top-trumps/house", { method: "POST", body: JSON.stringify(input) }, () => samplePlayHouse(input));
}

export function playTopTrumpsPvp(input: {
  listingId: number;
  opponentListingId: number;
  category: TopTrumpsCategory;
}): Promise<{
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
}> {
  return bayRequest("/play/top-trumps/pvp", { method: "POST", body: JSON.stringify(input) }, () => samplePlayPvp(input));
}

export function fetchMemberCards(ownerUserId?: number): Promise<{ cards: MemberCard[] }> {
  const qs =
    ownerUserId != null && Number.isFinite(ownerUserId) ? `?ownerUserId=${ownerUserId}` : "";
  return bayRequest(`/play/cards/members${qs}`, undefined, () => sampleMemberCards(ownerUserId), { public: true });
}

export type MemberSummary = {
  id: number;
  displayName: string;
  bio: string | null;
  role: "super_admin" | "admin" | "member";
  roleLabel: string;
  coinBalance: number;
  carCount: number;
};

export type MemberProfileCar = {
  id: number;
  make: string;
  model: string;
  trimName: string;
  bodyType: string;
  bhp: number;
  topSpeedMph: number;
  zeroToSixtySecs: number;
  year: number;
  colour: string;
  status: string;
  coinPrice: number;
};

export function fetchMembers(params?: {
  q?: string;
}): Promise<{ members: MemberSummary[]; q?: string | null }> {
  const q = params?.q?.trim();
  const query = q ? `?q=${encodeURIComponent(q)}` : "";
  return bayRequest(`/members${query}`, undefined, () => sampleMembers(q), { public: true });
}

export type ShowcaseSource = "pinned" | "highest_value";

export function fetchMemberProfile(id: number): Promise<{
  member: MemberSummary;
  cars: MemberProfileCar[];
  showcase: MemberProfileCar | null;
  showcaseSource: ShowcaseSource | null;
  showcaseListingId: number | null;
}> {
  return bayRequest(`/members/${id}`, undefined, () => sampleMemberProfile(id), { public: true });
}

export function giftBradCoins(
  memberId: number,
  input: { amount: number; note?: string },
): Promise<{
  ok: true;
  amount: number;
  senderBalance: number;
  receiverBalance: number;
  receiver: { id: number; displayName: string; coinBalance: number };
}> {
  return bayRequest(`/members/${memberId}/gift`, {
    method: "POST",
    body: JSON.stringify(input),
  }, () => sampleGift(memberId, input));
}

export function fetchTrades(): Promise<{ trades: TradeRow[] }> {
  return bayRequest("/play/trades", undefined, () => sampleTrades());
}

export type CompletedTradeCar = {
  listingId: number;
  make: string;
  model: string;
  trimName: string;
};

export type TradeHistoryStatus = "accepted" | "declined" | "cancelled";

export type CompletedTrade = {
  id: number;
  status: TradeHistoryStatus;
  resolvedAt: string;
  counterpartyName: string;
  /** Other member in this swap — for Trade again deep-links. */
  counterpartyUserId: number;
  /**
   * Listing the counterparty received (your `youGave`). Use as `theirCar` when
   * `theirCarAvailable` is true.
   */
  theirCarListingId: number;
  /** True when the counterparty still owns `theirCarListingId`. */
  theirCarAvailable: boolean;
  youGave: CompletedTradeCar;
  youGot: CompletedTradeCar;
  youWere: "offerer" | "receiver";
};

export function fetchCompletedTrades(
  limit = 40,
): Promise<{ trades: CompletedTrade[] }> {
  const qs = new URLSearchParams({ limit: String(limit) }).toString();
  return bayRequest(`/play/trades/history?${qs}`, undefined, () => sampleCompletedTrades(limit));
}

export function fetchTradeInboxCount(): Promise<{ pendingIncoming: number }> {
  return bayRequest("/play/trades/inbox-count", undefined, () => sampleTradeInboxCount(), { public: true });
}

export function createTrade(input: {
  offerListingId: number;
  requestListingId: number;
}): Promise<{ trade: { id: number; status: string } }> {
  return bayRequest("/play/trades", { method: "POST", body: JSON.stringify(input) }, () => sampleCreateTrade(input));
}

export function acceptTrade(id: number): Promise<{ ok: boolean }> {
  return bayRequest(`/play/trades/${id}/accept`, { method: "POST" }, () => sampleAcceptTrade(id));
}

export function declineTrade(id: number): Promise<{ ok: boolean }> {
  return bayRequest(`/play/trades/${id}/decline`, { method: "POST" }, () => sampleDeclineTrade(id));
}

export function cancelTrade(id: number): Promise<{ ok: boolean }> {
  return bayRequest(`/play/trades/${id}/cancel`, { method: "POST" }, () => sampleCancelTrade(id));
}

export type CueCard = { id: string; title: string; prompt: string };

export type ReviewType = "review" | "drag_race";

export type ReviewCar = {
  id: number;
  make: string;
  model: string;
  trimName: string;
  bodyType: string;
  colour: string;
  bhp: number;
  topSpeedMph: number;
  zeroToSixtySecs: number;
  /** Catalogue listing for Open car → /cars/:id when a bay listing exists for this model. */
  listingId: number | null;
  /** Year / Brad Coin price for the related listing — used by Compare tray picks. */
  listingYear: number | null;
  listingCoinPrice: number | null;
};

export type ReviewSummary = {
  id: number;
  type: ReviewType;
  title: string;
  status: "published" | "unpublished";
  createdAt: string;
  publisher: { id: number; displayName: string };
  car: ReviewCar;
  /** Present when type is drag_race. */
  carB: ReviewCar | null;
  cueCards: CueCard[];
  videoUrl: string;
  mimeType: string;
  likeCount: number;
  likedByMe: boolean;
  featured: boolean;
};

export type ReviewCarModel = {
  id: number;
  make: string;
  model: string;
  trimName: string;
  bodyType: string;
  colour: string;
  label: string;
};

export function fetchReviews(
  all = false,
  limit?: number,
  type?: ReviewType | "all",
): Promise<{ reviews: ReviewSummary[] }> {
  const params = new URLSearchParams();
  if (all) params.set("all", "1");
  if (limit != null && Number.isFinite(limit)) params.set("limit", String(limit));
  if (type === "review" || type === "drag_race") params.set("type", type);
  const qs = params.toString();
  return bayRequest(`/reviews${qs ? `?${qs}` : ""}`, undefined, () => sampleReviews(all, limit, type), { public: true });
}

export function fetchReview(id: number): Promise<{ review: ReviewSummary }> {
  return bayRequest(`/reviews/${id}`, undefined, () => sampleReview(id), { public: true });
}

export function fetchReviewModels(): Promise<{ models: ReviewCarModel[] }> {
  return bayRequest("/reviews/models", undefined, () => sampleReviewModels(), { public: true });
}

export function fetchCueCards(
  carModelId: number,
  carModelBId?: number,
): Promise<{
  type: ReviewType;
  car: { id: number; make: string; model: string; trimName: string };
  carB: { id: number; make: string; model: string; trimName: string } | null;
  cueCards: CueCard[];
}> {
  const qs =
    carModelBId != null && Number.isFinite(carModelBId)
      ? `?vs=${encodeURIComponent(String(carModelBId))}`
      : "";
  return bayRequest(`/reviews/cues/${carModelId}${qs}`, undefined, () => sampleCueCards(carModelId, carModelBId), { public: true });
}

export async function publishReview(input: {
  type?: ReviewType;
  carModelId: number;
  carModelBId?: number;
  title: string;
  video: Blob;
  filename?: string;
}): Promise<{ review: ReviewSummary }> {
  const body = new FormData();
  body.append("type", input.type ?? "review");
  body.append("carModelId", String(input.carModelId));
  if (input.type === "drag_race" && input.carModelBId != null) {
    body.append("carModelBId", String(input.carModelBId));
  }
  body.append("title", input.title);
  body.append("video", input.video, input.filename ?? "review.webm");
  await hydrateSampleBay();
  try {
    const response = await fetch(`${API_BASE}/reviews`, {
      method: "POST",
      credentials: "include",
      body,
    });
    const text = await response.text();
    let parsed: { review?: ReviewSummary; message?: string } | null = null;
    if (text) {
      try {
        parsed = JSON.parse(text) as { review?: ReviewSummary; message?: string };
      } catch {
        parsed = null;
      }
    }
    if (parsed && typeof parsed === "object" && response.ok && parsed.review) {
      return parsed as { review: ReviewSummary };
    }
    if (parsed && typeof parsed === "object" && !response.ok && response.status !== 404 && response.status !== 405) {
      throw new Error(parsed.message ?? "Publish failed");
    }
  } catch (err) {
    if (err instanceof Error && err.message !== "Publish failed" && !/json|unexpected|fetch/i.test(err.message)) {
      throw err;
    }
  }
  if (!loadSampleSession()) throw new Error("Publish failed");
  const published = samplePublishReview({
    type: input.type,
    carModelId: input.carModelId,
    carModelBId: input.carModelBId,
    title: input.title,
  });
  await persistSampleBay();
  return published;
}

export function unpublishReview(id: number): Promise<{ ok: boolean; status: string }> {
  return bayRequest(`/reviews/${id}/unpublish`, { method: "POST" }, () => sampleUnpublishReview(id));
}

export function likeReview(id: number): Promise<{ ok: boolean; liked: true; likeCount: number }> {
  return bayRequest(`/reviews/${id}/like`, { method: "POST" }, () => {
    const res = sampleLikeReview(id, true);
    return { ok: res.ok, liked: true as const, likeCount: res.likeCount };
  });
}

export function unlikeReview(id: number): Promise<{ ok: boolean; liked: false; likeCount: number }> {
  return bayRequest(`/reviews/${id}/like`, { method: "DELETE" }, () => {
    const res = sampleLikeReview(id, false);
    return { ok: res.ok, liked: false as const, likeCount: res.likeCount };
  });
}

export function fetchFeaturedReview(): Promise<{ review: ReviewSummary | null }> {
  return bayRequest("/reviews/featured", undefined, () => sampleFeaturedReview(), { public: true });
}

export function featureReview(id: number): Promise<{ ok: boolean; review: ReviewSummary }> {
  return bayRequest(`/reviews/${id}/feature`, { method: "POST" }, () => {
    const res = sampleFeatureReview(id, true);
    if (!res.review) throw new Error("Review not found.");
    return { ok: true, review: res.review };
  });
}

export function unfeatureReview(id: number): Promise<{ ok: boolean; review: ReviewSummary | null }> {
  return bayRequest(`/reviews/${id}/feature`, { method: "DELETE" }, () => sampleFeatureReview(id, false));
}

export function reviewVideoSrc(videoUrl: string): string {
  return `${API_BASE}${videoUrl}`;
}

export type AdminUser = {
  id: number;
  email: string;
  displayName: string;
  role: "super_admin" | "admin" | "member";
  coinBalance: number;
  accountStatus: "active" | "closed" | "frozen";
  createdAt?: string;
};

export type AdminGarage = { id: number; name: string; city: string; tagline: string };

export type AdminCarModel = {
  id: number;
  make: string;
  model: string;
  trimName: string;
  bodyType: string;
  fuel: string;
  drivetrain: string;
  doors: number;
  seats: number;
  bhp: number;
  topSpeedMph: number;
  zeroToSixtySecs: number;
};

export type AdminListing = {
  id: number;
  conditionType: "new" | "used";
  year: number;
  colour: string;
  mileage: number;
  coinPrice: number;
  ownerLabel: string;
  status: "available" | "owned" | "sold";
  garageId: number;
  make: string;
  model: string;
  trimName: string;
  garageName: string;
};

export type AdminHomeStats = {
  memberAccounts: number;
  frozenAccounts: number;
  listingsForSale: number;
  pendingTradeOffers: number;
  publishedReviews: number;
};

export function fetchAdminStats(): Promise<{ stats: AdminHomeStats }> {
  return bayRequest("/admin/stats", undefined, () => sampleAdminStats());
}

export function fetchAdminUsers(): Promise<{ users: AdminUser[] }> {
  return bayRequest("/admin/users", undefined, () => sampleAdminUsers());
}

export function deleteAdminUser(id: number): Promise<{ ok: true; removedUserId: number }> {
  return bayRequest(`/admin/users/${id}`, { method: "DELETE" }, () => sampleDeleteAdminUser(id));
}

export function patchAdminUser(
  id: number,
  body: {
    displayName?: string;
    role?: AdminUser["role"];
    accountStatus?: AdminUser["accountStatus"];
  },
): Promise<{ user: AdminUser }> {
  return bayRequest(`/admin/users/${id}`, { method: "PATCH", body: JSON.stringify(body) }, () => samplePatchAdminUser(id, body));
}

export function adjustAdminCoins(
  id: number,
  body: { delta: number; note?: string },
): Promise<{ balance: number; ledger: LedgerEntry[] }> {
  return bayRequest(`/admin/users/${id}/coins`, { method: "POST", body: JSON.stringify(body) }, () => sampleAdjustAdminCoins(id, body));
}

export type AdminCoinAdjustment = {
  id: number;
  userId: number;
  userDisplayName: string;
  userEmail: string;
  delta: number;
  balanceAfter: number;
  note: string;
  createdAt: string;
  createdByUserId: number | null;
  createdByDisplayName: string | null;
};

export function fetchAdminCoinAdjustments(
  limit = 50,
): Promise<{ adjustments: AdminCoinAdjustment[] }> {
  return bayRequest(`/admin/coin-adjustments?limit=${limit}`, undefined, () => sampleAdminCoinAdjustments(limit));
}

export function fetchAdminGarages(): Promise<{ garages: AdminGarage[] }> {
  return bayRequest("/admin/garages", undefined, () => sampleAdminGarages());
}

export function patchAdminGarage(
  id: number,
  body: Partial<Pick<AdminGarage, "name" | "city" | "tagline">>,
): Promise<{ garage: AdminGarage }> {
  return bayRequest(`/admin/garages/${id}`, { method: "PATCH", body: JSON.stringify(body) }, () => samplePatchAdminGarage(id, body));
}

export function fetchAdminCarModels(): Promise<{ models: AdminCarModel[] }> {
  return bayRequest("/admin/car-models", undefined, () => sampleAdminCarModels());
}

export function patchAdminCarModel(
  id: number,
  body: Partial<AdminCarModel>,
): Promise<{ model: AdminCarModel }> {
  return bayRequest(`/admin/car-models/${id}`, { method: "PATCH", body: JSON.stringify(body) }, () => samplePatchAdminCarModel(id, body));
}

export function fetchAdminListings(): Promise<{ listings: AdminListing[] }> {
  return bayRequest("/admin/listings", undefined, () => sampleAdminListings());
}

export function patchAdminListing(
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
): Promise<{ listing: AdminListing }> {
  return bayRequest(`/admin/listings/${id}`, { method: "PATCH", body: JSON.stringify(body) }, () => samplePatchAdminListing(id, body));
}

export type FamilyInvite = {
  id: number;
  code: string;
  createdByUserId: number;
  createdByDisplayName: string | null;
  createdAt: string;
  maxUses: number | null;
  usesCount: number;
  expiresAt: string | null;
  revokedAt: string | null;
};

export function fetchAdminInvites(): Promise<{
  invites: FamilyInvite[];
  requireInviteCode: boolean;
}> {
  return bayRequest("/admin/invites", undefined, () => sampleAdminInvites());
}

export function setAdminRequireInvite(
  requireInviteCode: boolean,
): Promise<{ requireInviteCode: boolean }> {
  return bayRequest("/admin/invites/require", {
    method: "PUT",
    body: JSON.stringify({ requireInviteCode }),
  }, () => sampleSetRequireInvite(requireInviteCode));
}

export function createAdminInvite(body: {
  code?: string;
  maxUses?: number | null;
  expiresAt?: string | null;
}): Promise<{ invite: FamilyInvite }> {
  return bayRequest("/admin/invites", { method: "POST", body: JSON.stringify(body) }, () => sampleCreateInvite(body));
}

export function revokeAdminInvite(id: number): Promise<{ invite: FamilyInvite }> {
  return bayRequest(`/admin/invites/${id}/revoke`, { method: "POST" }, () => sampleRevokeInvite(id));
}

export type { BayGameFinish, BayGameStart };

export function fetchBayGamesStatus(): Promise<{
  dailyCap: number;
  playedToday: number;
  remainingToday: number;
}> {
  return bayRequest("/play/games", undefined, () => sampleBayGamesStatus());
}

export function fetchBayGameHistory(): Promise<{
  rounds: Array<{
    id: number;
    game: string;
    mode: string;
    score: number | null;
    result: string | null;
    coinsAwarded: number;
    finishedAt: string | null;
  }>;
}> {
  return bayRequest("/play/games/history", undefined, () => sampleBayGameHistory());
}

export function startBayGame(input: {
  game: string;
  mode: "solo" | "challenge";
  opponentUserId?: number;
}): Promise<BayGameStart> {
  return bayRequest("/play/games/start", { method: "POST", body: JSON.stringify(input) }, () =>
    sampleStartBayGame(input),
  );
}

export function finishBayGame(input: {
  roundId: number;
  tiles?: number[];
  moves?: number;
  elapsedMs?: number;
  guess?: number;
  choice?: string;
  reactionMs?: number;
  falseStart?: boolean;
}): Promise<BayGameFinish> {
  return bayRequest("/play/games/finish", { method: "POST", body: JSON.stringify(input) }, () =>
    sampleFinishBayGame(input),
  );
}
