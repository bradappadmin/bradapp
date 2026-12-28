import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../auth-context";
import { ToastProvider } from "../toast-context";
import { PlayLobbyPage } from "./PlayLobbyPage";

vi.mock("../api", () => ({
  fetchMe: vi.fn(),
  fetchTradeInboxCount: vi.fn().mockResolvedValue({ pendingIncoming: 0 }),
  fetchFavouriteCount: vi.fn().mockResolvedValue({ count: 0 }),
  fetchBayGamesStatus: vi.fn(),
  fetchBayGameHistory: vi.fn(),
}));

import * as api from "../api";

describe("PlayLobbyPage", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.mocked(api.fetchMe).mockResolvedValue({
      user: {
        id: 1,
        email: "bradapp.admin@gmail.com",
        displayName: "Brad",
        bio: null,
        role: "admin",
        coinBalance: 5000,
      },
      dailyLogin: {
        amount: 25,
        claimDate: "2026-12-12",
        claimedToday: true,
        claimedJustNow: false,
        balance: 5000,
      },
    });
    vi.mocked(api.fetchBayGamesStatus).mockResolvedValue({
      dailyCap: 16,
      playedToday: 1,
      remainingToday: 15,
    });
    vi.mocked(api.fetchBayGameHistory).mockResolvedValue({ rounds: [] });
  });

  it("lists Top Trumps and the other bay games", async () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <ToastProvider>
            <PlayLobbyPage />
          </ToastProvider>
        </AuthProvider>
      </MemoryRouter>,
    );
    expect(await screen.findByRole("heading", { name: "Play" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Play Top Trumps" })).toHaveAttribute(
      "href",
      "/play?game=top-trumps",
    );
    expect(screen.getByRole("link", { name: "Play Car puzzle" })).toHaveAttribute("href", "/play/puzzle");
    expect(screen.getByRole("link", { name: "Play Guess the logo" })).toHaveAttribute("href", "/play/logo");
    expect(screen.getByRole("link", { name: "Play Guess the horsepower" })).toHaveAttribute(
      "href",
      "/play/horsepower",
    );
    expect(await screen.findByText(/15 Brad Coin game rounds left today/)).toBeInTheDocument();
  });
});
