import { describe, it, expect } from "vitest";
import { normalizeTarget } from "../../src/proxy/normalize";

describe("normalizeTarget", () => {
  it("rewrites /blob/ to /raw/", () => {
    expect(normalizeTarget("https://github.com/a/b/blob/main/x.ts")).toBe(
      "https://github.com/a/b/raw/main/x.ts",
    );
  });

  it("leaves non-blob paths unchanged", () => {
    expect(
      normalizeTarget("https://github.com/a/b/releases/download/v1/f.zip"),
    ).toBe("https://github.com/a/b/releases/download/v1/f.zip");
  });

  it("leaves raw.githubusercontent paths unchanged", () => {
    expect(
      normalizeTarget("https://raw.githubusercontent.com/a/b/main/x.ts"),
    ).toBe("https://raw.githubusercontent.com/a/b/main/x.ts");
  });
});
