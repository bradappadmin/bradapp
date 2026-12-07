import { afterEach, describe, expect, it } from "vitest";
import {
  SAMPLE_BRAD_EMAIL,
  SAMPLE_BRAD_USER,
  clearSampleSession,
  isSampleBradEmail,
  loadSampleSession,
  sampleSignIn,
  verifySampleBradPassword,
} from "./sample-auth";

function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    key(index: number) {
      return [...map.keys()][index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
  };
}

describe("sample-auth Brad bay sign-in", () => {
  afterEach(() => {
    clearSampleSession();
  });

  it("accepts the dotted Brad admin email and the undotted typo alias", () => {
    expect(isSampleBradEmail("bradapp.admin@gmail.com")).toBe(true);
    expect(isSampleBradEmail("BradApp.Admin@gmail.com")).toBe(true);
    expect(isSampleBradEmail("bradappadmin@gmail.com")).toBe(true);
    expect(isSampleBradEmail("other@example.com")).toBe(false);
  });

  it("verifies the seed password hash without storing plaintext in source", async () => {
    const password = process.env.TEST_BRAD_PASSWORD;
    if (!password) {
      // CI without the secret still checks the hash shape / wrong password path.
      expect(await verifySampleBradPassword("definitely-wrong-password")).toBe(false);
      return;
    }
    expect(await verifySampleBradPassword(password)).toBe(true);
  });

  it("signs Brad in on sample storage and restores via loadSampleSession", async () => {
    const password = process.env.TEST_BRAD_PASSWORD;
    if (!password) return;

    const storage = memoryStorage();
    const signed = await sampleSignIn(SAMPLE_BRAD_EMAIL, password, storage);
    expect(signed.user).toEqual(SAMPLE_BRAD_USER);
    expect(signed.dailyLogin.claimedToday).toBe(true);

    const loaded = loadSampleSession(storage);
    expect(loaded?.user.email).toBe(SAMPLE_BRAD_EMAIL);
    expect(loaded?.user.role).toBe("admin");
  });

  it("rejects wrong passwords and unknown emails", async () => {
    const storage = memoryStorage();
    await expect(sampleSignIn(SAMPLE_BRAD_EMAIL, "nope", storage)).rejects.toThrow(
      /incorrect/i,
    );
    await expect(
      sampleSignIn("stranger@example.com", "anything-long", storage),
    ).rejects.toThrow(/incorrect/i);
  });
});
