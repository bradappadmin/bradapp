import { useEffect, useId, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import * as api from "../api";
import { useAuth } from "../auth-context";
import { formatCoins } from "../cars";
import {
  NAV_GROUP_LABELS,
  type NavGroup,
  type NavItem,
  navItemsByGroup,
  visibleNavItems,
} from "../nav-items";
import { useCompareSelection } from "../use-compare-selection";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `block rounded-md px-3 py-2.5 font-display text-sm no-underline transition lg:px-3 lg:py-2 ${
    isActive
      ? "nav-link-active text-lime"
      : "text-steel hover:bg-white/[0.03] hover:text-mist"
  }`;

function NavCountBadge({
  count,
  ariaLabel,
  testId,
}: {
  count: number;
  ariaLabel: string;
  testId: string;
}) {
  if (count <= 0) return null;
  const label = count > 9 ? "9+" : String(count);
  return (
    <span
      className="ml-1.5 inline-flex min-w-[1.25rem] items-center justify-center rounded-md bg-rose px-1.5 py-0.5 font-display text-[11px] font-semibold leading-none text-white ring-1 ring-lime/45"
      aria-label={ariaLabel}
      data-testid={testId}
    >
      {label}
    </span>
  );
}

function CoinBalanceLink({
  balance,
  className = "",
}: {
  balance: number;
  className?: string;
}) {
  const label = formatCoins(balance);
  return (
    <Link
      to="/ledger"
      className={`nav-coin-chip inline-flex items-center rounded-md px-2.5 py-1 font-display text-sm font-semibold no-underline transition hover:border-lime/55 hover:bg-bay-panel/80 ${className}`}
      title="Open Brad Coin ledger"
      aria-label={`${label} — open ledger`}
    >
      {label}
    </Link>
  );
}

function CompareChip({ count, className = "" }: { count: number; className?: string }) {
  return (
    <Link
      to="/compare"
      className={`inline-flex items-center rounded-md border border-lime/35 bg-bay-panel/70 px-2.5 py-1 font-display text-sm font-semibold text-lime no-underline transition hover:border-lime/60 hover:bg-lime/10 ${className}`}
      aria-label={count > 0 ? `Compare, ${count} selected` : "Compare cars"}
    >
      Compare
      <NavCountBadge
        count={count}
        ariaLabel={`${count} car${count === 1 ? "" : "s"} in compare`}
        testId="compare-nav-badge"
      />
    </Link>
  );
}

function itemBadge(
  item: NavItem,
  favouriteCount: number,
  pendingTradeInbox: number,
  compareCount: number,
) {
  if (item.badge === "favourites") {
    return (
      <NavCountBadge
        count={favouriteCount}
        ariaLabel={`${favouriteCount} favourite${favouriteCount === 1 ? "" : "s"}`}
        testId="favourites-nav-badge"
      />
    );
  }
  if (item.badge === "trades") {
    return (
      <NavCountBadge
        count={pendingTradeInbox}
        ariaLabel={`${pendingTradeInbox} pending trade offer${pendingTradeInbox === 1 ? "" : "s"}`}
        testId="trades-inbox-badge"
      />
    );
  }
  if (item.badge === "compare") {
    return (
      <NavCountBadge
        count={compareCount}
        ariaLabel={`${compareCount} car${compareCount === 1 ? "" : "s"} in compare`}
        testId="compare-nav-badge"
      />
    );
  }
  return null;
}

function NavItemLink({
  item,
  favouriteCount,
  pendingTradeInbox,
  compareCount,
}: {
  item: NavItem;
  favouriteCount: number;
  pendingTradeInbox: number;
  compareCount: number;
}) {
  return (
    <NavLink to={item.to} className={linkClass} end={item.to === "/cars" ? false : undefined}>
      {item.label}
      {itemBadge(item, favouriteCount, pendingTradeInbox, compareCount)}
    </NavLink>
  );
}

function groupBadgeCount(
  group: NavGroup,
  favouriteCount: number,
  pendingTradeInbox: number,
  compareCount: number,
): number {
  if (group === "browse") return compareCount;
  if (group === "collection") return favouriteCount;
  if (group === "play") return pendingTradeInbox;
  return 0;
}

function DesktopNav({
  items,
  favouriteCount,
  pendingTradeInbox,
  compareCount,
  coinBalance,
  onSignOut,
}: {
  items: NavItem[];
  favouriteCount: number;
  pendingTradeInbox: number;
  compareCount: number;
  coinBalance: number | null;
  onSignOut?: () => void;
}) {
  const sections = navItemsByGroup(items).filter((section) => section.group !== "auth");
  const authItems = items.filter((item) => item.group === "auth");
  const [openGroup, setOpenGroup] = useState<NavGroup | null>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (!navRef.current?.contains(event.target as Node)) setOpenGroup(null);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenGroup(null);
    }
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <nav ref={navRef} className="hidden items-center gap-1 lg:flex" aria-label="Primary">
      {sections.map((section) => {
        const label =
          section.group === "auth"
            ? ""
            : NAV_GROUP_LABELS[section.group as Exclude<NavGroup, "auth">];
        if (section.items.length === 1) {
          const item = section.items[0]!;
          return (
            <NavItemLink
              key={item.to}
              item={item}
              favouriteCount={favouriteCount}
              pendingTradeInbox={pendingTradeInbox}
              compareCount={compareCount}
            />
          );
        }
        const open = openGroup === section.group;
        const badge = groupBadgeCount(
          section.group,
          favouriteCount,
          pendingTradeInbox,
          compareCount,
        );
        return (
          <div key={section.group} className="relative">
            <button
              type="button"
              className={`rounded-md px-2.5 py-1.5 font-display text-sm transition ${
                open ? "bg-white/[0.05] text-lime" : "text-steel hover:text-mist"
              }`}
              aria-expanded={open}
              aria-haspopup="menu"
              onClick={() => setOpenGroup(open ? null : section.group)}
            >
              {label}
              {section.group === "play" ? (
                <NavCountBadge
                  count={pendingTradeInbox}
                  ariaLabel={`${pendingTradeInbox} pending trade offer${pendingTradeInbox === 1 ? "" : "s"}`}
                  testId="trades-inbox-badge"
                />
              ) : null}
              {section.group === "collection" ? (
                <NavCountBadge
                  count={favouriteCount}
                  ariaLabel={`${favouriteCount} favourite${favouriteCount === 1 ? "" : "s"}`}
                  testId="favourites-nav-badge"
                />
              ) : null}
              {section.group === "browse" && badge > 0 ? (
                <NavCountBadge
                  count={compareCount}
                  ariaLabel={`${compareCount} car${compareCount === 1 ? "" : "s"} in compare`}
                  testId="compare-nav-badge"
                />
              ) : null}
            </button>
            {open ? (
              <div
                role="menu"
                aria-label={label}
                className="nav-dropdown-panel absolute right-0 z-30 mt-2 min-w-[11rem] rounded-md border p-1.5"
              >
                {section.items.map((item) => (
                  <div key={item.to} role="none">
                    <NavItemLink
                      item={item}
                      favouriteCount={favouriteCount}
                      pendingTradeInbox={pendingTradeInbox}
                      compareCount={compareCount}
                    />
                  </div>
                ))}
                {section.group === "account" && onSignOut ? (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={onSignOut}
                    className="block w-full rounded-md px-3 py-2 text-left font-display text-sm text-steel transition hover:bg-white/[0.03] hover:text-rose"
                  >
                    Sign out
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        );
      })}
      {authItems.map((item) => (
        <NavItemLink
          key={item.to}
          item={item}
          favouriteCount={favouriteCount}
          pendingTradeInbox={pendingTradeInbox}
          compareCount={compareCount}
        />
      ))}
      <CompareChip count={compareCount} className="ml-1" />
      {coinBalance !== null ? (
        <CoinBalanceLink balance={coinBalance} className="ml-1" />
      ) : null}
    </nav>
  );
}

function MobileNavSections({
  items,
  favouriteCount,
  pendingTradeInbox,
  compareCount,
  coinBalance,
  onSignOut,
}: {
  items: NavItem[];
  favouriteCount: number;
  pendingTradeInbox: number;
  compareCount: number;
  coinBalance: number | null;
  onSignOut?: () => void;
}) {
  const sections = navItemsByGroup(items);
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6">
      {sections.map((section) => (
        <div key={section.group} className="flex flex-col gap-0.5">
          {section.group !== "auth" ? (
            <p className="px-3 pb-1 pt-1 font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-steel/80">
              {NAV_GROUP_LABELS[section.group as Exclude<NavGroup, "auth">]}
            </p>
          ) : null}
          {section.items.map((item) => (
            <NavItemLink
              key={item.to}
              item={item}
              favouriteCount={favouriteCount}
              pendingTradeInbox={pendingTradeInbox}
              compareCount={compareCount}
            />
          ))}
          {section.group === "account" && onSignOut ? (
            <button
              type="button"
              onClick={onSignOut}
              className="block rounded-md px-3 py-2.5 text-left font-display text-sm text-steel transition hover:bg-white/[0.03] hover:text-rose"
            >
              Sign out
            </button>
          ) : null}
        </div>
      ))}
      <CompareChip count={compareCount} className="mt-1 w-fit" />
      {coinBalance !== null ? (
        <CoinBalanceLink balance={coinBalance} className="mt-1 w-fit" />
      ) : null}
    </div>
  );
}

export function SiteHeader() {
  const {
    user,
    pendingTradeInbox,
    favouriteCount,
    refreshTradeInbox,
    refreshFavouriteCount,
    setUser,
  } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  async function onSignOut() {
    await api.signOut();
    setUser(null);
    setMenuOpen(false);
    navigate("/");
  }
  const menuId = useId();
  const isAdmin = user?.role === "admin" || user?.role === "super_admin";
  const items = visibleNavItems({ signedIn: Boolean(user), isAdmin });
  const coinBalance = user ? user.coinBalance : null;
  const compareCount = useCompareSelection().length;

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!user) return;
    void refreshTradeInbox();
    void refreshFavouriteCount();
  }, [user, location.pathname, refreshTradeInbox, refreshFavouriteCount]);

  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previous;
    };
  }, [menuOpen]);

  return (
    <header className="nav-shell relative z-20">
      <div className="nav-shell-glow pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-3.5">
        <Link to="/" className="group shrink-0 no-underline">
          <span className="font-display text-xl font-bold tracking-tight text-white transition group-hover:text-mist sm:text-2xl">
            BradApp
          </span>
          <span
            className="bay-brand-line mt-1.5 block h-0.5 w-12 rounded-full transition-[width] duration-300 group-hover:w-16 sm:w-14 sm:group-hover:w-[4.5rem]"
            aria-hidden
          />
        </Link>

        <div className="flex items-center gap-3">
          {user ? (
            <CoinBalanceLink balance={user.coinBalance} className="lg:hidden" />
          ) : null}
          <CompareChip count={compareCount} className="lg:hidden" />

          <button
            type="button"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/15 bg-bay-panel/40 text-mist transition hover:border-lime/40 hover:text-lime lg:hidden"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label={
              menuOpen
                ? "Close menu"
                : pendingTradeInbox > 0
                  ? `Open menu, ${pendingTradeInbox} pending trade offer${pendingTradeInbox === 1 ? "" : "s"}`
                  : "Open menu"
            }
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span aria-hidden className="flex w-4 flex-col gap-1">
              <span
                className={`block h-0.5 w-full bg-current transition ${menuOpen ? "translate-y-1.5 rotate-45" : ""}`}
              />
              <span
                className={`block h-0.5 w-full bg-current transition ${menuOpen ? "opacity-0" : ""}`}
              />
              <span
                className={`block h-0.5 w-full bg-current transition ${menuOpen ? "-translate-y-1.5 -rotate-45" : ""}`}
              />
            </span>
            {pendingTradeInbox > 0 && !menuOpen ? (
              <span
                className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-rose ring-2 ring-bay-deep ring-offset-0"
                data-testid="trades-inbox-menu-dot"
                aria-hidden
              />
            ) : null}
          </button>

          <DesktopNav
            items={items}
            favouriteCount={favouriteCount}
            pendingTradeInbox={pendingTradeInbox}
            compareCount={compareCount}
            coinBalance={coinBalance}
            onSignOut={user ? () => void onSignOut() : undefined}
          />
        </div>
      </div>

      {menuOpen ? (
        <>
          <button
            type="button"
            className="fixed inset-0 z-10 bg-bay-deep/75 backdrop-blur-[2px] lg:hidden"
            aria-label="Close menu overlay"
            onClick={() => setMenuOpen(false)}
          />
          <nav
            id={menuId}
            aria-label="Primary mobile"
            className="nav-shell-panel relative z-20 border-t lg:hidden"
          >
            <MobileNavSections
              items={items}
              favouriteCount={favouriteCount}
              pendingTradeInbox={pendingTradeInbox}
              compareCount={compareCount}
              coinBalance={coinBalance}
              onSignOut={user ? () => void onSignOut() : undefined}
            />
          </nav>
        </>
      ) : null}
    </header>
  );
}
