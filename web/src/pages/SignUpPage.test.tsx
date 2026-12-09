import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../auth-context";
import { clearSampleMembers, clearSampleSession, loadSampleSession } from "../sample-auth";
import { SignUpPage } from "./SignUpPage";

vi.mock("../api", () => ({
  fetchMe: vi.fn().mockRejectedValue(new Error("unauthenticated")),
  fetchTradeInboxCount: vi.fn().mockResolvedValue({ pendingIncoming: 0 }),
  fetchFavouriteCount: vi.fn().mockResolvedValue({ count: 0 }),
  fetchSignupOptions: vi.fn(),
  signUp: vi.fn(),
}));

import * as api from "../api";

describe("SignUpPage Midnight Garage UI", () => {
  afterEach(() => {
    cleanup();
    clearSampleSession();
    clearSampleMembers();
  });

  beforeEach(() => {
    clearSampleSession();
    clearSampleMembers();
    vi.mocked(api.fetchSignupOptions).mockResolvedValue({ requireInviteCode: false });
    vi.mocked(api.fetchMe).mockRejectedValue(new Error("unauthenticated"));
  });

  it("shows BradApp brand hierarchy and bay atmosphere", async () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <SignUpPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByRole("heading", { name: "Create your account" })).toBeInTheDocument();
    expect(screen.getByText("Midnight garage")).toBeInTheDocument();
    expect(screen.getByText("BradApp")).toBeInTheDocument();
    expect(document.querySelector(".play-bay-glow")).not.toBeNull();
    expect(await screen.findByLabelText("Auth bay notes")).toBeInTheDocument();
    expect(screen.getByText(/Invite optional/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/signin");
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByLabelText("Confirm password")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show password" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show confirm password" })).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveAttribute("autocomplete", "username");
  });

  it("blocks signup when the two passwords do not match", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <AuthProvider>
          <SignUpPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    await user.type(await screen.findByLabelText("Display name"), "Shoo");
    await user.type(screen.getByLabelText("Email"), "match-check@example.com");
    await user.type(screen.getByLabelText("Password"), "long-enough");
    await user.type(screen.getByLabelText("Confirm password"), "different1");
    await user.click(screen.getByRole("button", { name: "Sign up" }));

    expect(await screen.findByText(/Passwords do not match/i)).toBeInTheDocument();
    expect(api.signUp).not.toHaveBeenCalled();
  });

  it("marks invite optional when require-invite is off", async () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <SignUpPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByLabelText(/Family invite code \(optional\)/i)).toBeInTheDocument();
    expect(screen.queryByText(/invite-only right now/i)).not.toBeInTheDocument();
  });

  it("requires invite when require-invite is on", async () => {
    vi.mocked(api.fetchSignupOptions).mockResolvedValue({ requireInviteCode: true });
    render(
      <MemoryRouter>
        <AuthProvider>
          <SignUpPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    const field = await screen.findByLabelText(/^Family invite code$/i);
    expect(field).toBeRequired();
    expect(screen.getByText(/invite-only right now/i)).toBeInTheDocument();
    expect(await screen.findByText(/Invite required/i)).toBeInTheDocument();
  });

  it("prefills the invite code from the signup link query", async () => {
    render(
      <MemoryRouter initialEntries={["/signup?invite=FAMILY-BAY-2026"]}>
        <AuthProvider>
          <SignUpPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    const field = await screen.findByLabelText(/Family invite code \(optional\)/i);
    expect(field).toHaveValue("FAMILY-BAY-2026");
  });

  it("opens a sample member when live signup returns Request failed (static 405)", async () => {
    const user = userEvent.setup();
    vi.mocked(api.signUp).mockRejectedValue(new Error("Request failed"));
    vi.mocked(api.fetchMe).mockImplementation(async () => {
      const sample = loadSampleSession();
      if (!sample) throw new Error("unauthenticated");
      return sample;
    });

    render(
      <MemoryRouter initialEntries={["/signup"]}>
        <AuthProvider>
          <Routes>
            <Route path="/signup" element={<SignUpPage />} />
            <Route path="/" element={<p>Home bay</p>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );

    await user.type(await screen.findByLabelText("Display name"), "Shoo (Daddy)");
    await user.type(screen.getByLabelText("Email"), "shoo0204@gmail.com");
    await user.type(screen.getByLabelText("Password"), "long-enough");
    await user.type(screen.getByLabelText("Confirm password"), "long-enough");
    await user.click(screen.getByRole("button", { name: "Sign up" }));

    await waitFor(() => {
      expect(screen.getByText("Home bay")).toBeInTheDocument();
    });
    expect(loadSampleSession()?.user.email).toBe("shoo0204@gmail.com");
  });
});
