import { afterEach, describe, expect, it } from "vitest";
import {
  SAMPLE_BRAD_EMAIL,
  SAMPLE_BRAD_USER,
  SAMPLE_MEMBER_STARTING_COINS,
  clearSampleMembers,
  clearSampleSession,
  enterSampleBayAsBrad,
  isSampleBradEmail,
  loadSampleSession,
  sampleSignIn,
  sampleSignUp,
} from "./sample-auth";

describe("sample-auth Brad bay sign-in", () => {
  afterEach(() => {
    clearSampleSession();
    clearSampleMembers();
  });

  it("accepts the dotted Brad admin email and the undotted typo alias", () => {
    expect(isSampleBradEmail("bradapp.admin@gmail.com")).toBe(true);
    expect(isSampleBradEmail("BradApp.Admin@gmail.com")).toBe(true);
    expect(isSampleBradEmail("bradappadmin@gmail.com")).toBe(true);
    expect(isSampleBradEmail("other@example.com")).toBe(false);
  });

  it("enters the sample bay in memory without shipping a password hash", () => {
    expect(loadSampleSession()).toBeNull();
    const signed = enterSampleBayAsBrad();
    expect(signed.user).toEqual(SAMPLE_BRAD_USER);
    expect(loadSampleSession()?.user.email).toBe(SAMPLE_BRAD_EMAIL);
    clearSampleSession();
    expect(loadSampleSession()).toBeNull();
  });

  it("opens sample bay for Brad emails when the API is offline", () => {
    const signed = sampleSignIn(SAMPLE_BRAD_EMAIL, "anything");
    expect(signed.user.role).toBe("admin");
    expect(sampleSignIn("bradappadmin@gmail.com", "x").user.email).toBe(SAMPLE_BRAD_EMAIL);
  });

  it("rejects unknown emails", () => {
    expect(() => sampleSignIn("stranger@example.com", "anything-long")).toThrow(/incorrect/i);
  });

  it("creates a sample member and allows sign-in in the same tab", () => {
    const created = sampleSignUp({
      email: "shoo0204@gmail.com",
      password: "long-enough",
      displayName: "Shoo (Daddy)",
    });
    expect(created.user.role).toBe("member");
    expect(created.user.coinBalance).toBe(SAMPLE_MEMBER_STARTING_COINS);
    expect(loadSampleSession()?.user.displayName).toBe("Shoo (Daddy)");

    clearSampleSession();
    const signed = sampleSignIn("shoo0204@gmail.com", "anything");
    expect(signed.user.displayName).toBe("Shoo (Daddy)");
  });

  it("blocks sample signup with Brad's reserved email", () => {
    expect(() =>
      sampleSignUp({
        email: SAMPLE_BRAD_EMAIL,
        password: "long-enough",
        displayName: "Not Brad",
      }),
    ).toThrow(/reserved/i);
  });
});
