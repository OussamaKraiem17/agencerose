import { describe, expect, it } from "vitest";
import { normalizeProperty } from "./api";

describe("normalizeProperty energy class", () => {
  it("uses the persisted energyClass field", () => {
    const property = normalizeProperty({
      id: "property-1",
      energyClass: "B",
    });

    expect(property.energy).toBe("B");
  });

  it("keeps D only as a fallback for legacy properties", () => {
    const property = normalizeProperty({ id: "legacy-property" });

    expect(property.energy).toBe("D");
  });
});
