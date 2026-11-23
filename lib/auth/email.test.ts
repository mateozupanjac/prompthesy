import { describe, expect, it } from "vitest";

import { normalizeEmail } from "./email";

describe("normalizeEmail", () => {
  it("trims and lower-cases plain addresses", () => {
    expect(normalizeEmail("  Ana.Horvat+iching@Example.HR ")).toBe(
      "ana.horvat+iching@example.hr",
    );
  });

  it.each([
    "",
    "ana",
    "ana@",
    "@example.com",
    "ana@example",
    "ana@-example.com",
    "ana example@example.com",
    "ana@example.com, eve@evil.test",
    "ana@example.com;eve@evil.test",
    "Ana <ana@example.com>",
    "ana@example.com (eve@evil.test)",
    '"ana@example.com"@evil.test',
    "ana@exämple.com",
    "ana@example.com\r\nBcc: eve@evil.test",
    `${"a".repeat(250)}@example.com`,
  ])("rejects %j", (input) => {
    expect(normalizeEmail(input)).toBeNull();
  });
});
