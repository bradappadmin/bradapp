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

/** Matches api DEFAULT_MEMBER_STARTING_COINS for the static sample bay. */
export const SAMPLE_MEMBER_STARTING_COINS = 250;

export const SAMPLE_BRAD_USER: User = {
  id: 1,
  email: SAMPLE_BRAD_EMAIL,
  displayName: "Brad",
  bio: "Bay host — reviews, drag races, and fair play.",
  role: "admin",
  coinBalance: 5000,
};

/** Current sample session for this browser. Restored from IndexedDB after reload. */
let activeSampleUser: User | null = null;

/** Members created via sample signup in this browser (sign-in can reopen them). */
const sampleMembers = new Map<string, User>();
let nextSampleMemberId = 100;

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

/** Test helper — clears sample members registered in this browser. */
export function clearSampleMembers(): void {
  sampleMembers.clear();
  nextSampleMemberId = 100;
}

export function exportSampleAuthSnapshot(): {
  members: User[];
  nextMemberId: number;
  session: User | null;
} {
  return {
    members: listSampleMembers(),
    nextMemberId: nextSampleMemberId,
    session: activeSampleUser ? { ...activeSampleUser } : null,
  };
}

export function restoreSampleAuthSnapshot(snapshot: {
  members?: User[];
  nextMemberId?: number;
  session?: User | null;
}): void {
  sampleMembers.clear();
  for (const member of snapshot.members ?? []) {
    if (!member?.email) continue;
    sampleMembers.set(normalizeSampleEmail(member.email), { ...member });
  }
  if (Number.isFinite(snapshot.nextMemberId) && (snapshot.nextMemberId ?? 0) >= 100) {
    nextSampleMemberId = snapshot.nextMemberId as number;
  }
  activeSampleUser = snapshot.session ? { ...snapshot.session } : null;
}

export function listSampleMembers(): User[] {
  return [...sampleMembers.values()].map((user) => ({ ...user }));
}

export function removeSampleMemberById(id: number): User | null {
  for (const [email, member] of sampleMembers) {
    if (member.id !== id) continue;
    sampleMembers.delete(email);
    if (activeSampleUser?.id === id) activeSampleUser = null;
    return { ...member };
  }
  return null;
}

export function updateSampleProfile(input: {
  displayName: string;
  bio?: string;
}): User {
  if (!activeSampleUser) {
    throw new Error("Sign in to update your sample bay profile.");
  }
  const displayName = input.displayName.trim().slice(0, 120);
  if (!displayName) throw new Error("Display name is required.");
  const bio = (input.bio ?? "").trim().slice(0, 160);
  activeSampleUser = { ...activeSampleUser, displayName, bio };
  const key = normalizeSampleEmail(activeSampleUser.email);
  const member = sampleMembers.get(key);
  if (member) sampleMembers.set(key, { ...member, displayName, bio });
  return { ...activeSampleUser };
}

export function replaceSampleUser(next: User): User {
  if (activeSampleUser && activeSampleUser.id === next.id) {
    activeSampleUser = { ...next };
  }
  for (const [email, member] of sampleMembers) {
    if (member.id === next.id) {
      sampleMembers.set(email, { ...next });
    }
  }
  return { ...next };
}

/** Keep the in-tab sample wallet in sync after a purchase or similar spend. */
export function setSampleUserBalance(userId: number, email: string, balance: number): User | null {
  if (activeSampleUser && activeSampleUser.id === userId) {
    activeSampleUser = { ...activeSampleUser, coinBalance: balance };
  }
  const key = normalizeSampleEmail(email);
  const member = sampleMembers.get(key);
  if (member && member.id === userId) {
    sampleMembers.set(key, { ...member, coinBalance: balance });
  }
  return activeSampleUser && activeSampleUser.id === userId ? activeSampleUser : null;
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
 * When the live API is unreachable, create a member in this tab's sample bay.
 * Password is not stored — demo identity only for static publish hosts.
 */
export function sampleSignUp(input: {
  email: string;
  password: string;
  displayName: string;
}): { user: User; dailyLogin: SampleDailyLogin } {
  const email = normalizeSampleEmail(input.email);
  const displayName = input.displayName.trim().slice(0, 120);
  if (!email || !email.includes("@")) {
    throw new Error("Enter a valid email address.");
  }
  if (displayName.length < 1) {
    throw new Error("Enter a display name.");
  }
  if (input.password.trim().length < 8) {
    throw new Error("Password must be at least 8 characters.");
  }
  if (isSampleBradEmail(email)) {
    throw new Error("That email is reserved for Brad. Sign in instead.");
  }
  if (sampleMembers.has(email)) {
    throw new Error("An account with that email already exists in this sample bay. Sign in instead.");
  }

  const user: User = {
    id: nextSampleMemberId,
    email,
    displayName,
    bio: "",
    role: "member",
    coinBalance: SAMPLE_MEMBER_STARTING_COINS,
  };
  nextSampleMemberId += 1;
  sampleMembers.set(email, user);
  activeSampleUser = { ...user };
  return {
    user: activeSampleUser,
    dailyLogin: sampleDailyLogin(activeSampleUser.coinBalance),
  };
}

/**
 * When the live API is unreachable, Brad’s email opens the sample bay.
 * Sample members created this tab can sign back in the same way.
 * Password is not checked against any shipped hash (demo identity only).
 */
export function sampleSignIn(
  email: string,
  _password: string,
): { user: User; dailyLogin: SampleDailyLogin } {
  if (isSampleBradEmail(email)) {
    return enterSampleBayAsBrad();
  }
  const member = sampleMembers.get(normalizeSampleEmail(email));
  if (member) {
    activeSampleUser = { ...member };
    return {
      user: activeSampleUser,
      dailyLogin: sampleDailyLogin(member.coinBalance),
    };
  }
  throw new Error("Email or password is incorrect.");
}
