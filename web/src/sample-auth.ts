/**
 * Sample Brad sign-in for static publish-app hosting (no MySQL API).
 * Password verified against the same bcrypt hash as api seed — plaintext never stored here.
 */
import bcrypt from "bcryptjs";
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

/** Common typo without the dot — still signs Brad in on the sample bay. */
const SAMPLE_BRAD_EMAIL_ALIASES = new Set([
  SAMPLE_BRAD_EMAIL,
  "bradappadmin@gmail.com",
]);

/** Same committed hash as api/src/seed.ts Brad admin (plaintext never in this repo). */
const SAMPLE_BRAD_PASSWORD_HASH =
  "$2a$12$EpJhNF5BOG5tE8Un1njOw.QPa6MGZJ.Hd264KxKounBEWe5q0aohm";

const SAMPLE_SESSION_KEY = "bradapp.sampleAuth.v1";

export const SAMPLE_BRAD_USER: User = {
  id: 1,
  email: SAMPLE_BRAD_EMAIL,
  displayName: "Brad",
  bio: "Bay host — reviews, drag races, and fair play.",
  role: "admin",
  coinBalance: 5000,
};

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

export async function verifySampleBradPassword(password: string): Promise<boolean> {
  if (!password) return false;
  return bcrypt.compare(password, SAMPLE_BRAD_PASSWORD_HASH);
}

type SampleSession = { user: User };

function readSession(storage: Storage = localStorage): SampleSession | null {
  try {
    const raw = storage.getItem(SAMPLE_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SampleSession;
    if (!parsed?.user?.email || !parsed.user.displayName) return null;
    return {
      user: {
        ...SAMPLE_BRAD_USER,
        ...parsed.user,
        email: SAMPLE_BRAD_EMAIL,
        role: "admin",
      },
    };
  } catch {
    return null;
  }
}

function writeSession(user: User, storage: Storage = localStorage): void {
  try {
    storage.setItem(SAMPLE_SESSION_KEY, JSON.stringify({ user }));
  } catch {
    // ignore quota / private mode
  }
}

export function clearSampleSession(storage: Storage = localStorage): void {
  try {
    storage.removeItem(SAMPLE_SESSION_KEY);
  } catch {
    // ignore
  }
}

export function loadSampleSession(storage: Storage = localStorage): {
  user: User;
  dailyLogin: SampleDailyLogin;
} | null {
  const session = readSession(storage);
  if (!session) return null;
  return { user: session.user, dailyLogin: sampleDailyLogin(session.user.coinBalance) };
}

export async function sampleSignIn(
  email: string,
  password: string,
  storage: Storage = localStorage,
): Promise<{ user: User; dailyLogin: SampleDailyLogin }> {
  if (!isSampleBradEmail(email)) {
    throw new Error("Email or password is incorrect.");
  }
  const ok = await verifySampleBradPassword(password);
  if (!ok) {
    throw new Error("Email or password is incorrect.");
  }
  writeSession(SAMPLE_BRAD_USER, storage);
  return { user: SAMPLE_BRAD_USER, dailyLogin: sampleDailyLogin() };
}
