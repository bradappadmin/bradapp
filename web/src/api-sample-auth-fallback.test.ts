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

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
    try {
      localStorage.clear();
    } catch {
      // ignore
    }
  });

  it("signs Brad in via sample auth when /auth/signin returns SPA HTML", async () => {
    const password = process.env.TEST_BRAD_PASSWORD;
    if (!password) return;

    const api = await import("./api");
    const res = await api.signIn({
      email: "bradapp.admin@gmail.com",
      password,
    });
    expect(res.user.email).toBe("bradapp.admin@gmail.com");
    expect(res.user.role).toBe("admin");
    expect(res.user.displayName).toBe("Brad");
  });

  it("also accepts the undotted bradappadmin alias on sample auth", async () => {
    const password = process.env.TEST_BRAD_PASSWORD;
    if (!password) return;

    const api = await import("./api");
    const res = await api.signIn({
      email: "bradappadmin@gmail.com",
      password,
    });
    expect(res.user.email).toBe("bradapp.admin@gmail.com");
  });
});
