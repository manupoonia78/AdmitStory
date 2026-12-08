import { describe, expect, it } from "vitest";
import { MARKETING_ROUTES, isMarketingRoute } from "./routes";

describe("MARKETING_ROUTES", () => {
  it("are the public pages and the guides", () => {
    expect(MARKETING_ROUTES.slice(0, 5)).toEqual([
      "/",
      "/pricing",
      "/how-it-works",
      "/about",
      "/guides",
    ]);
    expect(MARKETING_ROUTES).toContain("/guides/mba-ai-policies-2026-27");
    expect(MARKETING_ROUTES).toContain("/guides/harvard-mba-essays");
    expect(MARKETING_ROUTES.slice(-2)).toEqual(["/privacy", "/terms"]);
  });

  it("recognises marketing paths and nothing else", () => {
    expect(isMarketingRoute("/pricing")).toBe(true);
    expect(isMarketingRoute("/home")).toBe(false);
    expect(isMarketingRoute("/pricing/")).toBe(false);
  });
});
