/** Shared primary navigation — grouped for dropdowns and the mobile menu. */

export type NavAuth = "any" | "required" | "guest" | "admin";

export type NavGroup = "browse" | "collection" | "play" | "community" | "account" | "auth";

export type NavBadge = "trades" | "favourites" | "compare";

export type NavItem = {
  to: string;
  label: string;
  group: NavGroup;
  auth: NavAuth;
  badge?: NavBadge;
};

export const NAV_GROUP_LABELS: Record<Exclude<NavGroup, "auth">, string> = {
  browse: "Browse",
  collection: "Collection",
  play: "Play",
  community: "Community",
  account: "Account",
};

/**
 * Product order: browse → collection → play → community → account.
 * Desktop uses these groups as dropdowns; mobile shows the same groups.
 */
export const NAV_ITEMS: readonly NavItem[] = [
  { to: "/cars", label: "Cars", group: "browse", auth: "any" },
  { to: "/reviews", label: "Reviews", group: "browse", auth: "any" },
  { to: "/compare", label: "Compare", group: "browse", auth: "any", badge: "compare" },
  { to: "/garage", label: "My cars", group: "collection", auth: "required" },
  { to: "/favourites", label: "Favourites", group: "collection", auth: "required", badge: "favourites" },
  { to: "/ledger", label: "Ledger", group: "collection", auth: "required" },
  { to: "/play", label: "Play", group: "play", auth: "any" },
  { to: "/trades", label: "Trades", group: "play", auth: "required", badge: "trades" },
  { to: "/members", label: "Members", group: "community", auth: "any" },
  { to: "/leaderboard", label: "Leaderboard", group: "community", auth: "required" },
  { to: "/account", label: "Account", group: "account", auth: "required" },
  { to: "/how-to", label: "How to", group: "account", auth: "any" },
  { to: "/admin", label: "Admin", group: "account", auth: "admin" },
  { to: "/signin", label: "Sign in", group: "auth", auth: "guest" },
  { to: "/signup", label: "Sign up", group: "auth", auth: "guest" },
] as const;

export function visibleNavItems(opts: {
  signedIn: boolean;
  isAdmin: boolean;
}): NavItem[] {
  return NAV_ITEMS.filter((item) => {
    switch (item.auth) {
      case "any":
        return true;
      case "required":
        return opts.signedIn;
      case "guest":
        return !opts.signedIn;
      case "admin":
        return opts.isAdmin;
      default: {
        const _exhaustive: never = item.auth;
        return _exhaustive;
      }
    }
  });
}

export function navItemsByGroup(items: NavItem[]): { group: NavGroup; items: NavItem[] }[] {
  const order: NavGroup[] = ["browse", "collection", "play", "community", "account", "auth"];
  return order
    .map((group) => ({ group, items: items.filter((item) => item.group === group) }))
    .filter((section) => section.items.length > 0);
}
