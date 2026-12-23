import { describe, expect, it } from "vitest";
import { matchPlace } from "./places";

const states = [
  { name: "Lagos", lgas: ["Ikeja", "Eti-Osa"] },
  { name: "Federal Capital Territory", lgas: ["Abuja Municipal"] },
];

describe("matchPlace", () => {
  it("finds the state and local government of an address", () => {
    const place = matchPlace(
      "12 Allen Ave, Ikeja, Lagos",
      [
        { longText: "Ikeja", types: ["locality"] },
        { longText: "Lagos", types: ["administrative_area_level_1"] },
        { longText: "Nigeria", types: ["country"] },
      ],
      states,
    );

    expect(place).toEqual({ address: "12 Allen Ave, Ikeja, Lagos", state: "Lagos", lga: "Ikeja" });
  });

  it("ignores the word State when matching", () => {
    const place = matchPlace(
      "Victoria Island",
      [{ longText: "Lagos State", types: ["administrative_area_level_1"] }],
      states,
    );

    expect(place.state).toBe("Lagos");
    expect(place.lga).toBe("");
  });

  it("leaves state and local government blank for an unknown place", () => {
    expect(matchPlace("Somewhere", [{ longText: "Mars", types: ["locality"] }], states)).toEqual({
      address: "Somewhere",
      state: "",
      lga: "",
    });
  });
});
