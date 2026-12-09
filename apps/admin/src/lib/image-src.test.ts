import { describe, expect, it } from "vitest";
import { getSafeImageSrc } from "./image-src";

describe("getSafeImageSrc", () => {
  it.each([
    "https://dev-lemonade-bucket.lon1.digitaloceanspaces.com/a.jpg",
    "https://live-bucket.lon1.cdn.digitaloceanspaces.com/a.jpg",
    "https://res.cloudinary.com/demo/a.jpg",
  ])("keeps %s", (url) => {
    expect(getSafeImageSrc(url, "/fallback.png")).toBe(url);
  });

  it("falls back for other hosts, bad urls and missing images", () => {
    expect(getSafeImageSrc("https://example.com/a.jpg", "/fallback.png")).toBe("/fallback.png");
    expect(getSafeImageSrc("not a url", "/fallback.png")).toBe("/fallback.png");
    expect(getSafeImageSrc(null, "/fallback.png")).toBe("/fallback.png");
  });
});
