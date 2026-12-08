import { afterEach, describe, expect, it, vi } from "vitest";
import {
  carStudioImageUrl,
  carStudioSvgDataUrl,
  clearCarStudioImageCache,
  mappedStudioPhotoUrl,
  paintOptionsFor,
  resolveCarStudioImageUrl,
  resolveStudioCarTokens,
  STUDIO_PAINT_COLOURS,
  wikipediaTitleCandidates,
} from "./car-image";

afterEach(() => {
  clearCarStudioImageCache();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("resolveStudioCarTokens", () => {
  it("maps Audi RS6 Estate to a6 + rs6 + estate", () => {
    expect(
      resolveStudioCarTokens({
        make: "Audi",
        model: "RS6",
        bodyType: "Estate",
        year: 2019,
        fuel: "Petrol",
      }),
    ).toEqual({
      make: "audi",
      modelFamily: "a6",
      modelRange: "rs6",
      modelVariant: "estate",
      modelYear: "2019",
      powerTrain: "petrol",
    });
  });

  it("maps BMW M3 Saloon to 3 series + m3", () => {
    expect(
      resolveStudioCarTokens({ make: "BMW", model: "M3", bodyType: "Saloon" }),
    ).toMatchObject({
      make: "bmw",
      modelFamily: "3 series",
      modelRange: "m3",
      modelVariant: "sedan",
    });
  });

  it("maps Civic Type R and Golf R performance lines", () => {
    expect(
      resolveStudioCarTokens({ make: "Honda", model: "Civic Type R", bodyType: "Hatchback" }),
    ).toMatchObject({
      modelFamily: "civic",
      modelRange: "type r",
      modelVariant: "hatchback",
    });
    expect(
      resolveStudioCarTokens({ make: "Volkswagen", model: "Golf R", bodyType: "Hatchback" }),
    ).toMatchObject({
      modelFamily: "golf",
      modelRange: "r",
    });
  });

  it("aliases Mercedes-AMG C 63 onto the mercedes c-class range", () => {
    expect(
      resolveStudioCarTokens({ make: "Mercedes-AMG", model: "C 63 S", bodyType: "Saloon" }),
    ).toMatchObject({
      make: "mercedes",
      modelFamily: "c-class",
      modelRange: "c 63",
      modelVariant: "sedan",
    });
  });

  it("maps Tesla Roadster for studio CDN tokens", () => {
    expect(
      resolveStudioCarTokens({
        make: "Tesla",
        model: "Roadster",
        bodyType: "Convertible",
        year: 2026,
        fuel: "Electric",
      }),
    ).toMatchObject({
      make: "tesla",
      modelFamily: "roadster",
      modelVariant: "convertible",
      modelYear: "2026",
      powerTrain: "electric",
    });
  });
});

describe("wikipediaTitleCandidates", () => {
  it("adds RS spacing and Tesla Roadster generation titles", () => {
    expect(wikipediaTitleCandidates({ make: "Audi", model: "RS6" })).toEqual(
      expect.arrayContaining(["Audi RS6", "Audi RS 6"]),
    );
    expect(
      wikipediaTitleCandidates({ make: "Tesla", model: "Roadster" }),
    ).toEqual(
      expect.arrayContaining([
        "Tesla Roadster",
        "Tesla Roadster (second generation)",
        "Tesla Roadster (2008)",
      ]),
    );
  });
});

describe("carStudioImageUrl", () => {
  it("returns the seed Wikimedia map synchronously for catalogue cars", () => {
    const mapped = mappedStudioPhotoUrl({ make: "Audi", model: "RS6" });
    expect(mapped).toMatch(/wikimedia\.org/);
    expect(
      carStudioImageUrl({
        make: "Audi",
        model: "RS6",
        colour: "Racing Red",
        bodyType: "Estate",
        year: 2019,
      }),
    ).toBe(mapped);
    expect(carStudioImageUrl({ make: "NoSuch", model: "Car" })).toMatch(
      /^data:image\/svg\+xml/,
    );
  });
});

describe("resolveCarStudioImageUrl", () => {
  it("uses free Wikipedia / Wikimedia photos when the API returns a thumb", async () => {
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

    const url = await resolveCarStudioImageUrl({
      make: "Audi",
      model: "RS6",
      colour: "Racing Red",
      bodyType: "Estate",
      year: 2019,
      width: 400,
    });
    expect(url).toContain("wikimedia.org");
    expect(url).not.toContain("cdn.imagin.studio");
    expect(url).not.toMatch(/^data:image\/svg\+xml/);
  });

  it("falls back to white-studio SVG when Wikipedia has no thumb", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({ query: { pages: { "-1": { title: "Missing" } } } }),
      })),
    );

    const url = await resolveCarStudioImageUrl({
      make: "UnknownMake",
      model: "UnknownModel",
      colour: "Laser Blue",
      bodyType: "Hatchback",
    });
    expect(url).toMatch(/^data:image\/svg\+xml/);
    const decoded = decodeURIComponent(url.replace(/^data:image\/svg\+xml;charset=utf-8,/, ""));
    expect(decoded).toContain("#2563eb");
    expect(decoded).toContain("#ffffff");
  });

  it("exposes a curated paint list for listing forms", () => {
    expect(STUDIO_PAINT_COLOURS).toContain("Racing Red");
    expect(STUDIO_PAINT_COLOURS).toContain("Midnight Black");
    expect(paintOptionsFor("Racing Red")[0]).toBe("Arctic White");
    expect(paintOptionsFor("Custom Blue")[0]).toBe("Custom Blue");
  });

  it("builds the SVG helper for paint-accurate white-studio fallbacks", () => {
    const url = carStudioSvgDataUrl({
      make: "Vauxhall",
      model: "Corsa",
      colour: "Laser Blue",
      bodyType: "Hatchback",
    });
    expect(url).toMatch(/^data:image\/svg\+xml/);
  });
});
