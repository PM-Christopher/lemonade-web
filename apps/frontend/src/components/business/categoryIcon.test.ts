import { describe, expect, it } from "vitest";
import { Briefcase, Car, Gavel, UtensilsCrossed } from "lucide-react";
import { categoryIcon } from "./categoryIcon";

describe("categoryIcon", () => {
  it("picks a picture from the category name", () => {
    expect(categoryIcon("Restaurants & Catering")).toBe(UtensilsCrossed);
    expect(categoryIcon("Automotive")).toBe(Car);
    expect(categoryIcon("Legal Services")).toBe(Gavel);
  });

  it("falls back to a briefcase for names it does not know", () => {
    expect(categoryIcon("Zzz")).toBe(Briefcase);
  });
});
