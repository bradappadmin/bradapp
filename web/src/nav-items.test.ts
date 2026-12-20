import { describe, expect, it } from "vitest";
import { navItemsByGroup, NAV_ITEMS, visibleNavItems } from "./nav-items";

describe("nav-items product order", () => {
  it("lists browse before collection before play before account", () => {
    const labels = NAV_ITEMS.filter((i) => i.auth !== "guest").map((i) => i.label);
    expect(labels.indexOf("Cars")).toBeLessThan(labels.indexOf("My cars"));
    expect(labels.indexOf("My cars")).toBeLessThan(labels.indexOf("Play"));
    expect(labels.indexOf("Play")).toBeLessThan(labels.indexOf("Account"));
    expect(labels.indexOf("Compare")).toBeLessThan(labels.indexOf("My cars"));
    expect(labels.indexOf("How to")).toBeGreaterThan(labels.indexOf("Account"));
  });

  it("filters guest vs signed-in vs admin the same for desktop and mobile", () => {
    const guest = visibleNavItems({ signedIn: false, isAdmin: false }).map((i) => i.label);
    expect(guest).toEqual([
      "Cars",
      "Reviews",
      "Compare",
      "Play",
      "Members",
      "How to",
      "Sign in",
      "Sign up",
    ]);

    const member = visibleNavItems({ signedIn: true, isAdmin: false }).map((i) => i.label);
    expect(member).toEqual([
      "Cars",
      "Reviews",
      "Compare",
      "My cars",
      "Favourites",
      "Ledger",
      "Play",
      "Trades",
      "Members",
      "Leaderboard",
      "Account",
      "How to",
    ]);
    expect(member).not.toContain("Admin");
    expect(member).not.toContain("Sign in");

    const admin = visibleNavItems({ signedIn: true, isAdmin: true }).map((i) => i.label);
    expect(admin[admin.length - 1]).toBe("Admin");
  });

  it("groups menus in product order", () => {
    const sections = navItemsByGroup(
      visibleNavItems({ signedIn: true, isAdmin: false }),
    ).map((s) => s.group);
    expect(sections).toEqual(["browse", "collection", "play", "community", "account"]);
  });
});
