import { describe, expect, it } from "vitest";
import { checkAccent, contrastRatio } from "./accent";

describe("theme contrast", () => {
  it("uses the WCAG luminance ratio", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBe(21);
    expect(contrastRatio("#ffffff", "#1d3fae")).toBeCloseTo(8.84, 2);
    expect(contrastRatio("#12161f", "#a8bbff")).toBeCloseTo(9.67, 2);
  });

  it("picks a contrasting label across bright, dark and midtone fills", () => {
    for (const fill of ["#FFFFFF", "#000000", "#787878", "#1D3FAE"]) {
      const accent = checkAccent(fill);
      expect(accent?.background).toBe(fill.toLowerCase());
      expect(accent?.ratio).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("rejects malformed and non-hex customization", () => {
    for (const value of [
      "#abc",
      "#12345678",
      "var(--brand)",
      "transparent",
      "#000000; color:red",
    ]) {
      expect(checkAccent(value)).toBeNull();
    }
  });
});
