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
    const { clearSampleSession } = await import("./sample-auth");
    clearSampleSession();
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
});
