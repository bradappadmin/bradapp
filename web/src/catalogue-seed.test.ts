import { describe, expect, it } from "vitest";
import {
  buildSampleListings,
  sampleBayDashboardStats,
  sampleCarFilters,
  sampleListing,
  sampleModels,
  searchSampleCars,
} from "./catalogue-seed";

describe("catalogue-seed sample bay", () => {
  it("builds a non-empty available catalogue", () => {
    const listings = buildSampleListings();
    expect(listings.length).toBeGreaterThan(200);
    expect(listings.every((l) => l.status === "available")).toBe(true);
    expect(listings[0]?.id).toBe(1);
  });

  it("exposes filter options covering makes and garages", () => {
    const filters = sampleCarFilters();
    expect(filters.makes).toContain("Porsche");
    expect(filters.makes).toContain("Aston Martin");
    expect(filters.makes).toContain("Tesla");
    expect(filters.makes.length).toBeGreaterThan(40);
    expect(filters.conditions).toEqual(["new", "used"]);
    expect(filters.garages.length).toBeGreaterThan(10);
    expect(filters.yearMin).toBeLessThan(1970);
    expect(filters.coinPriceMax).toBeGreaterThan(filters.coinPriceMin);
  });

  it("filters models by make", () => {
    const all = sampleModels();
    const porsche = sampleModels("Porsche");
    expect(all.length).toBeGreaterThan(porsche.length);
    expect(porsche).toContain("911");
    expect(porsche.every((m) => sampleModels().includes(m))).toBe(true);
  });

  it("searches and sorts by price ascending by default", () => {
    const res = searchSampleCars({ make: "Porsche" });
    expect(res.total).toBeGreaterThan(0);
    expect(res.listings.length).toBeGreaterThan(0);
    expect(res.listings.every((l) => l.make === "Porsche")).toBe(true);
    for (let i = 1; i < res.listings.length; i += 1) {
      expect(res.listings[i]!.coinPrice).toBeGreaterThanOrEqual(res.listings[i - 1]!.coinPrice);
    }
  });

  it("returns a listing detail by stable id", () => {
    const first = buildSampleListings()[0]!;
    const found = sampleListing(first.id);
    expect(found?.make).toBe(first.make);
    expect(found?.garageTagline).toBeTruthy();
    expect(sampleListing(999_999)).toBeNull();
  });

  it("includes the 2026 Tesla Roadster flying-bay stock", () => {
    const roadsters = buildSampleListings().filter(
      (l) => l.make === "Tesla" && l.model === "Roadster",
    );
    expect(roadsters.length).toBeGreaterThan(1);
    expect(roadsters.every((l) => l.year === 2026)).toBe(true);
    expect(roadsters.some((l) => /Founders/i.test(l.trimName))).toBe(true);
    expect(roadsters.some((l) => /Flying Car/i.test(l.trimName))).toBe(true);
    expect(roadsters.find((l) => /Flying/i.test(l.trimName))?.coinPrice).toBe(999);
    const search = searchSampleCars({ make: "Tesla", model: "Roadster", q: "Roadster" });
    expect(search.total).toBeGreaterThan(1);
  });

  it("includes vintage classics and a denser Tesla / Aston shelf", () => {
    const listings = buildSampleListings();
    const classic911 = listings.filter(
      (l) => l.make === "Porsche" && l.model === "911" && l.year >= 1970 && l.year <= 1979,
    );
    expect(classic911.length).toBeGreaterThan(5);
    expect(listings.filter((l) => l.make === "Porsche" && l.model === "911").length).toBeGreaterThan(
      20,
    );
    expect(listings.some((l) => l.make === "Aston Martin" && l.model === "DB5" && l.year === 1970)).toBe(
      true,
    );
    expect(listings.filter((l) => l.make === "Aston Martin").length).toBeGreaterThan(15);
    expect(listings.filter((l) => l.make === "Tesla").length).toBeGreaterThan(5);
    expect(sampleModels("Jeep")).toContain("Wrangler");
    expect(sampleModels("Lexus")).toContain("LC");
  });

  it("pages search results for Load more", () => {
    const first = searchSampleCars({ limit: "40", offset: "0" });
    expect(first.listings.length).toBe(40);
    expect(first.total).toBeGreaterThan(40);
    const second = searchSampleCars({ limit: "40", offset: "40" });
    expect(second.listings.length).toBeGreaterThan(0);
    expect(second.listings[0]?.id).not.toBe(first.listings[0]?.id);
  });

  it("finds Nissan models and Skyline generations by search", () => {
    const nissan = searchSampleCars({ make: "Nissan", limit: "200" });
    expect(nissan.total).toBeGreaterThan(40);
    expect(nissan.listings.every((l) => l.make === "Nissan")).toBe(true);
    const models = new Set(sampleModels("Nissan"));
    for (const model of ["Note", "Micra", "Qashqai", "Juke", "Leaf", "370Z", "Skyline R34", "Skyline V37"]) {
      expect(models.has(model)).toBe(true);
    }
    const skyline = searchSampleCars({ q: "Skyline", limit: "80" });
    const skylineModels = new Set(skyline.listings.map((l) => l.model));
    for (const model of [
      "Skyline ALSI",
      "Skyline C10",
      "Skyline R30",
      "Skyline R31",
      "Skyline R32",
      "Skyline R33",
      "Skyline R34",
      "Skyline V37",
      "Skyline GT-R R34",
    ]) {
      expect(skylineModels.has(model)).toBe(true);
    }
  });

  it("finds the Chery range and a forest-green Tiggo 8", () => {
    const chery = searchSampleCars({ make: "Chery", limit: "80" });
    expect(chery.total).toBeGreaterThan(20);
    expect(chery.listings.every((l) => l.make === "Chery")).toBe(true);
    const models = new Set(sampleModels("Chery"));
    for (const model of [
      "Tiggo",
      "Tiggo 2",
      "Tiggo 4",
      "Tiggo 7",
      "Tiggo 7 Pro",
      "Tiggo 8",
      "Tiggo 8 Pro",
      "Tiggo 9",
      "Arrizo 5",
      "Arrizo 8",
      "QQ",
      "QQ3",
      "Omoda 5",
    ]) {
      expect(models.has(model)).toBe(true);
    }
    const search = searchSampleCars({ q: "Chery", limit: "80" });
    expect(search.total).toBe(chery.total);
    const tiggo8 = buildSampleListings().filter(
      (l) => l.make === "Chery" && l.model === "Tiggo 8",
    );
    expect(tiggo8.length).toBeGreaterThan(0);
    expect(tiggo8.every((l) => l.colour === "Forest Green")).toBe(true);
    const named = searchSampleCars({ q: "Tiggo 8", limit: "40" });
    expect(named.listings.some((l) => l.model === "Tiggo 8" && l.colour === "Forest Green")).toBe(
      true,
    );
  });

  it("adds about 1000 extra cars with older, newer, and electric models", () => {
    const listings = buildSampleListings();
    expect(listings.length).toBeGreaterThan(3400);
    const models = new Set(listings.map((l) => `${l.make}|${l.model}`));
    expect(models.size).toBeGreaterThan(2000);
    expect(sampleModels("Ford")).toContain("Anglia");
    expect(sampleModels("Lada")).toEqual(
      expect.arrayContaining(["2101", "Vesta", "e-Largus"]),
    );
    expect(sampleModels("Volkswagen")).toContain("ID.4");
    expect(sampleModels("Kia")).toContain("EV3");
    const lada = searchSampleCars({ q: "Lada", limit: "40" });
    expect(lada.listings.some((l) => l.model === "2101" && l.year <= 1980)).toBe(true);
    expect(lada.listings.some((l) => l.model === "Vesta" && l.year >= 2020)).toBe(true);
    expect(lada.listings.some((l) => l.model === "e-Largus" && l.fuel === "Electric")).toBe(
      true,
    );
  });

  it("exposes bay dashboard stats for home", () => {
    const stats = sampleBayDashboardStats();
    expect(stats.listings).toBeGreaterThan(200);
    expect(stats.makes).toBeGreaterThan(50);
    expect(stats.garages).toBeGreaterThan(15);
    expect(stats.classics).toBeGreaterThan(20);
  });
});
