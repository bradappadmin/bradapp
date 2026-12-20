import { describe, expect, it } from "vitest";
import { emblemForMake } from "./make-emblems";

describe("make emblems", () => {
  it("returns a pictorial badge path and skips letter-only makes", () => {
    expect(emblemForMake("Volvo")).toBe("/emblems/volvo-iron-mark.svg");
    expect(emblemForMake("Audi")).toBe("/emblems/audi.svg");
    expect(emblemForMake("Ford")).toBeNull();
    expect(emblemForMake("BMW")).toBeNull();
    expect(emblemForMake("Volkswagen")).toBeNull();
  });
});
