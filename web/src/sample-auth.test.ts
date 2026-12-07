import { afterEach, describe, expect, it } from "vitest";
import {
  SAMPLE_BRAD_EMAIL,
  SAMPLE_BRAD_USER,
  clearSampleSession,
  enterSampleBayAsBrad,
  isSampleBradEmail,
  loadSampleSession,
  sampleSignIn,
} from "./sample-auth";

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
});
