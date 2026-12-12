import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

function staticHostFetch() {
  return vi.fn().mockImplementation((_input: RequestInfo | URL, init?: RequestInit) => {
    const method = (init?.method ?? "GET").toUpperCase();
    if (method !== "GET") {
      return Promise.resolve(new Response("", { status: 405 }));
    }
    return Promise.resolve(
      new Response("<!doctype html><html></html>", {
        status: 200,
        headers: { "Content-Type": "text/html" },
      }),
    );
  });
}

describe("sample family accounts on the static host", () => {
  beforeEach(async () => {
    vi.resetModules();
    vi.stubGlobal("fetch", staticHostFetch());
    const { resetSampleBayPersistence } = await import("./sample-persist");
    await resetSampleBayPersistence();
  });

  afterEach(async () => {
    const { clearSampleMembers, clearSampleSession } = await import("./sample-auth");
    const { resetSampleBayPersistence } = await import("./sample-persist");
    clearSampleSession();
    clearSampleMembers();
    await resetSampleBayPersistence();
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it("lets a family member sign back in after logout and a simulated reload", async () => {
    const api = await import("./api");
    const created = await api.signUp({
      email: "cousin@example.com",
      password: "long-enough",
      displayName: "Family Cousin",
    });
    expect(created.user.coinBalance).toBe(250);

    await api.signOut();
    await expect(api.fetchMe()).rejects.toThrow(/Request failed|unauthenticated/i);

    const { clearSampleMembers, clearSampleSession } = await import("./sample-auth");
    const { forgetSampleBayHydration } = await import("./sample-persist");
    clearSampleSession();
    clearSampleMembers();
    forgetSampleBayHydration();

    const signed = await api.signIn({
      email: "cousin@example.com",
      password: "anything-after-reload",
    });
    expect(signed.user.displayName).toBe("Family Cousin");
    expect(signed.user.email).toBe("cousin@example.com");
    expect((await api.fetchMe()).user.displayName).toBe("Family Cousin");
  });

  it("lists the signed-up family member on Brad’s admin accounts page", async () => {
    const api = await import("./api");
    await api.signUp({
      email: "cousin@example.com",
      password: "long-enough",
      displayName: "Family Cousin",
    });
    await api.signOut();

    const brad = await api.signIn({
      email: "bradapp.admin@gmail.com",
      password: "unused-on-sample-bay",
    });
    expect(brad.user.role).toBe("admin");

    const accounts = await api.fetchAdminUsers();
    const emails = accounts.users.map((user) => user.email);
    expect(emails).toContain("bradapp.admin@gmail.com");
    expect(emails).toContain("cousin@example.com");
    expect(accounts.users.find((user) => user.email === "cousin@example.com")?.displayName).toBe(
      "Family Cousin",
    );

    const overview = await api.fetchAdminStats();
    expect(overview.stats.memberAccounts).toBe(
      accounts.users.filter((user) => user.role === "member").length,
    );

    const invites = await api.fetchAdminInvites();
    expect(Array.isArray(invites.invites)).toBe(true);

    const cousin = accounts.users.find((user) => user.email === "cousin@example.com");
    expect(cousin).toBeTruthy();
    const removed = await api.deleteAdminUser(cousin!.id);
    expect(removed.ok).toBe(true);
    const after = await api.fetchAdminUsers();
    expect(after.users.some((user) => user.email === "cousin@example.com")).toBe(false);

    await api.signOut();
    await expect(
      api.signIn({ email: "cousin@example.com", password: "anything-after-reload" }),
    ).rejects.toThrow(/incorrect/i);
  });
});
