import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("auth API sample fallback", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response("<!doctype html><html></html>", {
          status: 200,
          headers: { "Content-Type": "text/html" },
        }),
      ),
    );
  });

  afterEach(async () => {
    const { clearSampleMembers, clearSampleSession } = await import("./sample-auth");
    clearSampleSession();
    clearSampleMembers();
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it("signs Brad in via sample auth when /auth/signin returns SPA HTML", async () => {
    const api = await import("./api");
    const res = await api.signIn({
      email: "bradapp.admin@gmail.com",
      password: "unused-on-sample-bay",
    });
    expect(res.user.email).toBe("bradapp.admin@gmail.com");
    expect(res.user.role).toBe("admin");
    expect(res.user.displayName).toBe("Brad");
  });

  it("also accepts the undotted bradappadmin alias on sample auth", async () => {
    const api = await import("./api");
    const res = await api.signIn({
      email: "bradappadmin@gmail.com",
      password: "unused-on-sample-bay",
    });
    expect(res.user.email).toBe("bradapp.admin@gmail.com");
  });

  it("creates a sample member when /auth/signup returns 405 (static host)", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("", { status: 405 })),
    );
    const api = await import("./api");
    const res = await api.signUp({
      email: "shoo0204@gmail.com",
      password: "long-enough",
      displayName: "Shoo (Daddy)",
    });
    expect(res.user.email).toBe("shoo0204@gmail.com");
    expect(res.user.displayName).toBe("Shoo (Daddy)");
    expect(res.user.role).toBe("member");
    expect(res.user.coinBalance).toBe(250);

    const again = await api.signIn({
      email: "shoo0204@gmail.com",
      password: "anything-in-this-tab",
    });
    expect(again.user.email).toBe("shoo0204@gmail.com");
    expect(again.user.displayName).toBe("Shoo (Daddy)");
  });

  it("creates a sample member when signup JSON says Method Not Allowed", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: "Method Not Allowed" }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }),
      ),
    );
    const api = await import("./api");
    const res = await api.signUp({
      email: "shoo-json@gmail.com",
      password: "long-enough",
      displayName: "Shoo JSON",
    });
    expect(res.user.email).toBe("shoo-json@gmail.com");
    expect(res.user.role).toBe("member");
  });
});
