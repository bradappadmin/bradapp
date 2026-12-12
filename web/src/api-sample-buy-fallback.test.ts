import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("sample bay buy fallback", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((input: RequestInfo | URL) => {
        const path = String(input);
        if (path.includes("/auth/")) {
          return Promise.resolve(new Response("", { status: 405 }));
        }
        if (path.includes("/trade/")) {
          return Promise.resolve(new Response("", { status: 405 }));
        }
        return Promise.resolve(
          new Response("<!doctype html><html></html>", {
            status: 200,
            headers: { "Content-Type": "text/html" },
          }),
        );
      }),
    );
  });

  afterEach(async () => {
    const { clearSampleMembers, clearSampleSession } = await import("./sample-auth");
    const { resetSampleTrade } = await import("./sample-trade");
    clearSampleSession();
    clearSampleMembers();
    resetSampleTrade();
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it("lets a new member buy a 60 BC car when the live buy route returns 405", async () => {
    const api = await import("./api");
    const signed = await api.signUp({
      email: "cousin@example.com",
      password: "long-enough",
      displayName: "Cousin",
    });
    expect(signed.user.coinBalance).toBe(250);

    const listing = await api.fetchListing(4);
    expect(listing.listing.make).toBe("Ford");
    expect(listing.listing.model).toBe("Fiesta");
    expect(listing.listing.coinPrice).toBe(60);

    const bought = await api.buyListing(4);
    expect(bought.ok).toBe(true);
    expect(bought.coinPrice).toBe(60);
    expect(bought.balance).toBe(190);

    const me = await api.fetchMe();
    expect(me.user.coinBalance).toBe(190);

    const owned = await api.fetchListing(4);
    expect(owned.listing.status).toBe("owned");
    expect(owned.listing.ownerUserId).toBe(signed.user.id);
    expect(owned.listing.ownerLabel).toBe("Cousin");

    const garage = await api.fetchGarage();
    expect(garage.cars.map((car) => car.id)).toEqual([4]);
    expect(garage.totalValue).toBe(60);

    const wallet = await api.fetchWallet();
    expect(wallet.balance).toBe(190);
    expect(wallet.ledger.some((row) => row.reason === "purchase" && row.delta === -60)).toBe(
      true,
    );

    const purchases = await api.fetchPurchaseHistory();
    expect(purchases.purchases).toHaveLength(1);
    expect(purchases.purchases[0]?.listingId).toBe(4);
    expect(purchases.purchases[0]?.paidPrice).toBe(60);
  });

  it("buys in the sample bay when Vite preview proxies a down API as empty 500", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((input: RequestInfo | URL) => {
        const path = String(input);
        if (path.includes("/auth/") || path.includes("/trade/")) {
          return Promise.resolve(new Response("", { status: 500 }));
        }
        return Promise.resolve(
          new Response("<!doctype html><html></html>", {
            status: 200,
            headers: { "Content-Type": "text/html" },
          }),
        );
      }),
    );
    const api = await import("./api");
    const signed = await api.signUp({
      email: "cousin-preview@example.com",
      password: "long-enough",
      displayName: "Cousin Preview",
    });
    const bought = await api.buyListing(4);
    expect(signed.user.coinBalance).toBe(250);
    expect(bought.balance).toBe(190);
  });

  it("keeps a real insufficient-coins error from the live API", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            error: "insufficient_coins",
            message: "Not enough Brad Coins for this purchase.",
          }),
          { status: 400, headers: { "Content-Type": "application/json" } },
        ),
      ),
    );
    const api = await import("./api");
    await expect(api.buyListing(4)).rejects.toThrow("Not enough Brad Coins for this purchase.");
  });
});
