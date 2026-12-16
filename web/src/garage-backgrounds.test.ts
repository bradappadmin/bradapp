import { afterEach, describe, expect, it, vi } from "vitest";
import {
  GARAGE_BAY_BACKGROUNDS,
  applyGarageBackground,
  pickRandomGarageBackground,
} from "./garage-backgrounds";

describe("garage backgrounds", () => {
  afterEach(() => {
    document.documentElement.style.removeProperty("--bay-photo-url");
    vi.restoreAllMocks();
  });

  it("ships ten photographic bay backgrounds including F1, Tesla, and black A6 e-tron", () => {
    expect(GARAGE_BAY_BACKGROUNDS).toHaveLength(10);
    const ids = GARAGE_BAY_BACKGROUNDS.map((b) => b.id);
    expect(ids).toEqual(
      expect.arrayContaining(["formula-one-pit", "tesla-bay", "audi-a6-etron-black"]),
    );
    for (const bay of GARAGE_BAY_BACKGROUNDS) {
      expect(bay.src).toMatch(/^\/images\/garage-bays\//);
    }
  });

  it("picks a different bay when excluding the current one", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const first = pickRandomGarageBackground();
    const second = pickRandomGarageBackground(first.id);
    expect(second.id).not.toBe(first.id);
  });

  it("applies the bay photo as a CSS custom property", () => {
    applyGarageBackground("/images/garage-bays/07-audi-a6-etron-black.jpg");
    expect(document.documentElement.style.getPropertyValue("--bay-photo-url")).toBe(
      'url("/images/garage-bays/07-audi-a6-etron-black.jpg")',
    );
  });
});
