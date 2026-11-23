import { describe, expect, it } from "vitest";

import { footnoteApplies } from "./footnote";
import { lineText } from "./names";

describe("footnoteApplies", () => {
  it("applies to unchanging readings", () => {
    expect(footnoteApplies(56, 0)).toBe(true);
    expect(footnoteApplies(56, 2)).toBe(false);
  });

  it("applies to Kun only with all six lines changing", () => {
    expect(footnoteApplies(2, 0)).toBe(false);
    expect(footnoteApplies(2, 6)).toBe(true);
  });
});

describe("lineText", () => {
  it("drops the line's ordinal", () => {
    expect(lineText("Second: Poised confidence.")).toBe("Poised confidence.");
    expect(lineText("Top: Lost in drama.")).toBe("Lost in drama.");
  });
});
