import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ReviewCarThumb } from "./ReviewCarThumb";

describe("ReviewCarThumb", () => {
  it("renders a studio photo for the review car", async () => {
    render(
      <ReviewCarThumb
        car={{
          make: "Ford",
          model: "Focus",
          trimName: "ST",
          bodyType: "Hatchback",
          colour: "Midnight Black",
        }}
      />,
    );

    await waitFor(() => {
      const img = document.querySelector("img");
      expect(img?.getAttribute("src") ?? "").toMatch(/wikimedia\.org|data:image\/svg\+xml/);
    });
    expect(
      screen.getByRole("img", { name: /Ford Focus ST in Midnight Black/i }),
    ).toBeInTheDocument();
  });

  it("uses linked listing paint and year for a realistic studio thumb", async () => {
    render(
      <ReviewCarThumb
        car={{
          make: "Porsche",
          model: "911",
          trimName: "GT3",
          bodyType: "Coupe",
          colour: "Racing Red",
          year: 2022,
        }}
      />,
    );

    await waitFor(() => {
      const img = document.querySelector("img");
      expect(img?.getAttribute("src") ?? "").toMatch(/wikimedia\.org|data:image\/svg\+xml/);
    });
  });
});
