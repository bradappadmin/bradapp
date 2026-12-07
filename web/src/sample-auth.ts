/**
 * Sample Brad bay for static publish-app hosting (no MySQL API).
 * No password hashes or secrets ship in the client — sample identity is an
 * explicit public demo session kept in memory only for this tab.
 */
import type { User } from "./types";

/** Mirrors api DailyLoginStatus — kept local to avoid a circular import with api.ts. */
export type SampleDailyLogin = {
  amount: number;
  claimDate: string;
  claimedToday: boolean;
  claimedJustNow: boolean;
  balance: number;
  streak?: number;
  streakBonusAwarded?: number;
  streakMilestones?: Array<{ streak: number; coins: number }>;
};

export const SAMPLE_BRAD_EMAIL = "bradapp.admin@gmail.com";

/** Common typo without the dot — still opens the sample bay as Brad. */
const SAMPLE_BRAD_EMAIL_ALIASES = new Set([
  SAMPLE_BRAD_EMAIL,
  "bradappadmin@gmail.com",
]);

export const SAMPLE_BRAD_USER: User = {
  id: 1,
  email: SAMPLE_BRAD_EMAIL,
  displayName: "Brad",
  bio: "Bay host — reviews, drag races, and fair play.",
  role: "admin",
  coinBalance: 5000,
};

/** In-memory only — never restore admin from localStorage. */
let activeSampleUser: User | null = null;

function todayClaimDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function sampleDailyLogin(balance = SAMPLE_BRAD_USER.coinBalance): SampleDailyLogin {
  return {
    amount: 25,
    claimDate: todayClaimDate(),
    claimedToday: true,
    claimedJustNow: false,
    balance,
    streak: 1,
    streakBonusAwarded: 0,
    streakMilestones: [
      { streak: 3, coins: 15 },
      { streak: 7, coins: 50 },
    ],
  };
}

export function normalizeSampleEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isSampleBradEmail(email: string): boolean {
  return SAMPLE_BRAD_EMAIL_ALIASES.has(normalizeSampleEmail(email));
}

export function clearSampleSession(): void {
  activeSampleUser = null;
}

export function loadSampleSession(): {
  user: User;
  dailyLogin: SampleDailyLogin;
} | null {
  if (!activeSampleUser) return null;
  return {
    user: activeSampleUser,
    dailyLogin: sampleDailyLogin(activeSampleUser.coinBalance),
  };
}

/** Open the public sample bay as Brad (no credential material in the bundle). */
export function enterSampleBayAsBrad(): {
  user: User;
  dailyLogin: SampleDailyLogin;
} {
  activeSampleUser = { ...SAMPLE_BRAD_USER };
  return { user: activeSampleUser, dailyLogin: sampleDailyLogin() };
}

/**
 * When the live API is unreachable, Brad’s email opens the sample bay.
 * Password is not checked against any shipped hash (demo identity only).
 */
export function sampleSignIn(
  email: string,
  _password: string,
): { user: User; dailyLogin: SampleDailyLogin } {
  if (!isSampleBradEmail(email)) {
    throw new Error("Email or password is incorrect.");
  }
  return enterSampleBayAsBrad();
}
