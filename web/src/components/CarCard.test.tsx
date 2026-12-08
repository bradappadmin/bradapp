import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { clearCarStudioImageCache } from "../car-image";
import { CarCard, CarHeroVisual } from "./CarCard";

describe("CarCard", () => {
  afterEach(() => {
    cleanup();
    clearCarStudioImageCache();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("shows colour cue, key specs, and a Brad Coin price badge", () => {
    render(
      <MemoryRouter>
        <CarCard
          to="/cars/9"
          badge="price"
          car={{
            id: 9,
            make: "Porsche",
            model: "911",
            trimName: "GT3",
            bodyType: "Coupe",
            colour: "Racing Red",
            year: 2022,
            bhp: 502,
            topSpeedMph: 198,
            zeroToSixtySecs: 3.2,
            coinPrice: 420,
            status: "available",
          }}
        />
      </MemoryRouter>,
    );

    expect(screen.getByRole("link", { name: /Porsche 911 GT3/i })).toHaveAttribute(
      "href",
      "/cars/9",
    );
    expect(screen.getByText("420 BC")).toBeInTheDocument();
    expect(screen.getByText("502")).toBeInTheDocument();
    expect(screen.getByText("3.2s")).toBeInTheDocument();
    expect(screen.getByText("198 mph")).toBeInTheDocument();
    expect(screen.getByText(/Racing Red/)).toBeInTheDocument();
    expect(document.querySelector("img")).not.toBeNull();
  });

  it("renders a photo-first media card with Top Trumps peek under the studio photo", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          query: {
            pages: {
              "1": {
                thumbnail: {
                  source:
                    "https://upload.wikimedia.org/wikipedia/commons/thumb/x/xy/Audi_RS6.jpg/800px-Audi_RS6.jpg",
                },
              },
            },
          },
        }),
      })),
    );
    render(
      <MemoryRouter>
        <CarCard
          layout="media"
          to="/cars/9"
          badge="price"
          car={{
            id: 9,
            make: "Audi",
            model: "RS6",
            trimName: "Avant",
            bodyType: "Estate",
            colour: "Racing Red",
            year: 2019,
            bhp: 591,
            topSpeedMph: 155,
            zeroToSixtySecs: 3.6,
            coinPrice: 100,
            status: "available",
          }}
        />
      </MemoryRouter>,
    );
    expect(screen.getByRole("link", { name: /Audi RS6 Avant/i })).toHaveAttribute(
      "href",
      "/cars/9",
    );
    expect(screen.getByText("100 BC")).toBeInTheDocument();
    await waitFor(() => {
      const img = document.querySelector("img");
      expect(img?.getAttribute("src") ?? "").toMatch(/wikimedia\.org|data:image\/svg\+xml/);
    });
    expect(document.querySelector('[data-bay-frame="card"]')).not.toBeNull();
    await waitFor(() => {
      expect(document.querySelector('[data-studio-frame="white"]')).not.toBeNull();
    });
    const mediaShell = document.querySelector(".car-card-media");
    expect(mediaShell).not.toBeNull();
    expect(mediaShell?.className).toMatch(/car-card-media/);
    const peek = screen.getByLabelText("Top Trumps peek");
    expect(peek).toBeInTheDocument();
    expect(peek.textContent).toMatch(/Power/);
    expect(peek.textContent).toMatch(/0–60/);
    expect(peek.textContent).toMatch(/Top speed/);
    expect(screen.getByText("591")).toBeInTheDocument();
    expect(screen.getByText("3.6s")).toBeInTheDocument();
    expect(screen.getByText("155 mph")).toBeInTheDocument();
    // Media peek replaces the denser SpecPills row under the title.
    expect(screen.queryByLabelText("Key specs")).not.toBeInTheDocument();
  });

  it("keeps row cards without the media hover shell class", () => {
    render(
      <MemoryRouter>
        <CarCard
          to="/cars/9"
          car={{
            id: 9,
            make: "Ford",
            model: "Focus",
            colour: "Laser Blue",
            year: 2020,
          }}
        />
      </MemoryRouter>,
    );
    expect(document.querySelector(".car-card-media")).toBeNull();
  });

  it("renders a hero visual with bay framing and an accessible paint label", () => {
    render(
      <CarHeroVisual
        colour="Laser Blue"
        bodyType="SUV"
        make="Land Rover"
        model="Range Rover Sport"
        title="Range Rover Sport"
      />,
    );
    expect(screen.getByRole("img", { name: /Range Rover Sport in Laser Blue/i })).toBeInTheDocument();
    expect(document.querySelector('[data-bay-frame="hero"]')).not.toBeNull();
  });

  it("shows an owned badge for garage cars", () => {
    render(
      <CarCard
        badge="owned"
        car={{
          id: 2,
          make: "Ford",
          model: "Mustang",
          colour: "Laser Blue",
          year: 2019,
          bhp: 450,
          bodyType: "Coupe",
        }}
      />,
    );
    expect(screen.getByText("Owned")).toBeInTheDocument();
  });
});
