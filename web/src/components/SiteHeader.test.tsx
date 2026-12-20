import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../auth-context";
import { clearCompareSelection } from "../compare-selection";
import { SiteHeader } from "./SiteHeader";

vi.mock("../api", () => ({
  fetchMe: vi.fn(),
  signOut: vi.fn(),
  signIn: vi.fn(),
  signUp: vi.fn(),
  claimDailyBonus: vi.fn(),
  fetchDailyBonus: vi.fn(),
  fetchTradeInboxCount: vi.fn(),
  fetchFavouriteCount: vi.fn(),
}));

import * as api from "../api";

const member = {
  user: {
    id: 7,
    email: "member@example.com",
    displayName: "Member",
    bio: null,
    role: "member" as const,
    coinBalance: 200,
  },
  dailyLogin: {
    amount: 25,
    claimDate: "2026-11-09",
    claimedToday: true,
    claimedJustNow: false,
    balance: 200,
  },
};

describe("SiteHeader", () => {
  afterEach(() => {
    cleanup();
    clearCompareSelection();
  });

  beforeEach(() => {
    clearCompareSelection();
    vi.mocked(api.fetchMe).mockRejectedValue(new Error("unauthenticated"));
    vi.mocked(api.fetchTradeInboxCount).mockResolvedValue({ pendingIncoming: 0 });
    vi.mocked(api.fetchFavouriteCount).mockResolvedValue({ count: 0 });
  });

  it("toggles the mobile menu and shows grouped links when open", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <AuthProvider>
          <SiteHeader />
        </AuthProvider>
      </MemoryRouter>,
    );

    const brand = await screen.findByRole("link", { name: "BradApp" });
    expect(brand).toBeInTheDocument();
    expect(document.querySelector("header.nav-shell")).not.toBeNull();
    expect(document.querySelector(".bay-brand-line")).not.toBeNull();

    const openButton = screen.getByRole("button", { name: "Open menu" });
    expect(screen.queryByRole("navigation", { name: "Primary mobile" })).not.toBeInTheDocument();

    await user.click(openButton);
    const mobileNav = screen.getByRole("navigation", { name: "Primary mobile" });
    expect(mobileNav).toBeInTheDocument();
    expect(mobileNav).toHaveClass("nav-shell-panel");
    expect(screen.getByRole("button", { name: "Close menu" })).toBeInTheDocument();
    expect(mobileNav).toHaveTextContent("Cars");
    expect(mobileNav).toHaveTextContent("Reviews");
    expect(mobileNav).toHaveTextContent("Members");
    expect(mobileNav).toHaveTextContent("Compare");
    expect(mobileNav).toHaveTextContent("Play");
    expect(mobileNav).toHaveTextContent("How to");
    expect(mobileNav).toHaveTextContent("Sign in");
    expect(mobileNav).toHaveTextContent("Browse");
    expect(mobileNav).toHaveTextContent("Community");
    expect(mobileNav.textContent).toMatch(/Cars.*Reviews.*Compare.*Play.*Members.*How to.*Sign in/s);

    const hamburger = screen.getByRole("button", { name: "Close menu" });
    expect(hamburger.className).toMatch(/lg:hidden/);
    expect(screen.getByRole("navigation", { name: "Primary" }).className).toMatch(/lg:flex/);

    await user.click(hamburger);
    expect(screen.queryByRole("navigation", { name: "Primary mobile" })).not.toBeInTheDocument();
  });

  it("opens grouped desktop menus for signed-in members", async () => {
    vi.mocked(api.fetchMe).mockResolvedValue(member);
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <AuthProvider>
          <SiteHeader />
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByRole("button", { name: "Collection" })).toBeInTheDocument();
    const desktop = screen.getByRole("navigation", { name: "Primary" });
    expect(desktop).toHaveTextContent("Browse");
    expect(desktop).toHaveTextContent("Collection");
    expect(desktop).toHaveTextContent("Play");
    expect(desktop).toHaveTextContent("Community");
    expect(desktop).toHaveTextContent("Account");

    await user.click(screen.getByRole("button", { name: "Collection" }));
    expect(screen.getByRole("link", { name: /^My cars$/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^Favourites$/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^Ledger$/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Open menu" }));
    const mobileNav = screen.getByRole("navigation", { name: "Primary mobile" });
    expect(mobileNav).toHaveTextContent("Browse");
    expect(mobileNav).toHaveTextContent("Collection");
    expect(mobileNav).toHaveTextContent("Play");
    expect(mobileNav).toHaveTextContent("Community");
    expect(mobileNav).toHaveTextContent("Account");
    expect(mobileNav.textContent).toMatch(
      /Cars.*Reviews.*Compare.*My cars.*Favourites.*Ledger.*Play.*Trades.*Members.*Leaderboard.*Account.*How to/s,
    );
    expect(mobileNav).toHaveTextContent("Sign out");
    await user.click(screen.getByRole("button", { name: "Account" }));
    expect(screen.getAllByRole("button", { name: "Sign out" }).length).toBeGreaterThan(0);
  });

  it("hides the Trades inbox badge when pending count is zero", async () => {
    vi.mocked(api.fetchMe).mockResolvedValue(member);
    vi.mocked(api.fetchTradeInboxCount).mockResolvedValue({ pendingIncoming: 0 });

    render(
      <MemoryRouter>
        <AuthProvider>
          <SiteHeader />
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByRole("button", { name: /^Play/i })).toBeInTheDocument();
    expect(screen.queryByTestId("trades-inbox-badge")).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/pending trade offer/i)).not.toBeInTheDocument();
    expect(screen.queryByTestId("trades-inbox-menu-dot")).not.toBeInTheDocument();
  });

  it("hides the Favourites badge when count is zero", async () => {
    vi.mocked(api.fetchMe).mockResolvedValue(member);
    vi.mocked(api.fetchFavouriteCount).mockResolvedValue({ count: 0 });

    render(
      <MemoryRouter>
        <AuthProvider>
          <SiteHeader />
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByRole("button", { name: "Collection" })).toBeInTheDocument();
    expect(screen.queryByTestId("favourites-nav-badge")).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/favourite/i)).not.toBeInTheDocument();
  });

  it("shows a pending inbox badge on Play when signed in", async () => {
    vi.mocked(api.fetchMe).mockResolvedValue(member);
    vi.mocked(api.fetchTradeInboxCount).mockResolvedValue({ pendingIncoming: 3 });

    render(
      <MemoryRouter>
        <AuthProvider>
          <SiteHeader />
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByLabelText("3 pending trade offers")).toBeInTheDocument();
    const badge = screen.getAllByTestId("trades-inbox-badge")[0]!;
    expect(badge).toHaveTextContent("3");
    expect(badge.className).toMatch(/bg-rose/);
    expect(badge.className).toMatch(/ring-lime/);
    expect(screen.getByTestId("trades-inbox-menu-dot")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Open menu, 3 pending trade offers/i }),
    ).toBeInTheDocument();
  });

  it("shows a favourites count badge when signed in", async () => {
    vi.mocked(api.fetchMe).mockResolvedValue(member);
    vi.mocked(api.fetchFavouriteCount).mockResolvedValue({ count: 2 });

    render(
      <MemoryRouter>
        <AuthProvider>
          <SiteHeader />
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByLabelText("2 favourites")).toBeInTheDocument();
    const badge = screen.getAllByTestId("favourites-nav-badge")[0]!;
    expect(badge).toHaveTextContent("2");
    expect(badge.className).toMatch(/bg-rose/);
    expect(badge.className).toMatch(/ring-lime/);
  });

  it("caps the badge label at 9+", async () => {
    vi.mocked(api.fetchMe).mockResolvedValue(member);
    vi.mocked(api.fetchTradeInboxCount).mockResolvedValue({ pendingIncoming: 12 });
    vi.mocked(api.fetchFavouriteCount).mockResolvedValue({ count: 15 });

    render(
      <MemoryRouter>
        <AuthProvider>
          <SiteHeader />
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByLabelText("12 pending trade offers")).toBeInTheDocument();
    expect(screen.getAllByTestId("trades-inbox-badge")[0]).toHaveTextContent("9+");
    expect(await screen.findByLabelText("15 favourites")).toBeInTheDocument();
    expect(screen.getAllByTestId("favourites-nav-badge")[0]).toHaveTextContent("9+");
  });

  it("links the Brad Coin balance chip to the ledger", async () => {
    vi.mocked(api.fetchMe).mockResolvedValue(member);

    render(
      <MemoryRouter>
        <AuthProvider>
          <SiteHeader />
        </AuthProvider>
      </MemoryRouter>,
    );

    const chips = await screen.findAllByRole("link", {
      name: /200 BC — open ledger/i,
    });
    expect(chips.length).toBeGreaterThan(0);
    for (const chip of chips) {
      expect(chip).toHaveAttribute("href", "/ledger");
      expect(chip).toHaveAttribute("title", "Open Brad Coin ledger");
      expect(chip.className).toMatch(/nav-coin-chip/);
    }
  });
});
