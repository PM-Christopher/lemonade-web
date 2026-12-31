import { describe, expect, it } from "vitest";
import {
  Briefcase,
  Camera,
  Building2,
  Car,
  Church,
  Gavel,
  Hammer,
  Mic,
  Palette,
  Sprout,
  TrendingUp,
  UtensilsCrossed,
} from "lucide-react";
import { categoryIcon } from "./categoryIcon";

describe("categoryIcon", () => {
  it("picks a picture from the category name", () => {
    expect(categoryIcon("Restaurants & Catering")).toBe(UtensilsCrossed);
    expect(categoryIcon("Automotive")).toBe(Car);
    expect(categoryIcon("Legal Services")).toBe(Gavel);
  });

  it("gives each current category its own icon", () => {
    expect(categoryIcon("Career")).toBe(Briefcase);
    expect(categoryIcon("Carpentry")).toBe(Hammer);
    expect(categoryIcon("Business")).toBe(Building2);
    expect(categoryIcon("Arts & Culture")).toBe(Palette);
    expect(categoryIcon("Investment")).toBe(TrendingUp);
    expect(categoryIcon("Spirituality")).toBe(Church);
    expect(categoryIcon("Religion")).toBe(Church);
    expect(categoryIcon("TedX")).toBe(Mic);
  });

  it("only treats car as a word, so Career and Carpentry are not vehicles", () => {
    expect(categoryIcon("Car hire")).toBe(Car);
    expect(categoryIcon("Career")).not.toBe(Car);
    expect(categoryIcon("Carpentry")).not.toBe(Car);
  });

  it("falls back to a briefcase for names it does not know", () => {
    expect(categoryIcon("Zzz")).toBe(Briefcase);
  });

  it("uses the icon an admin chose over the name", () => {
    expect(categoryIcon("Pet Care", "sprout")).toBe(Sprout);
    expect(categoryIcon("Legal Services", "camera")).toBe(Camera);
  });

  it("falls back to the name when the chosen key is empty or unknown", () => {
    expect(categoryIcon("Legal Services", null)).toBe(Gavel);
    expect(categoryIcon("Legal Services", "nope")).toBe(Gavel);
  });
});
