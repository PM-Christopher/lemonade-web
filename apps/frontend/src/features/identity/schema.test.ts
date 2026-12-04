import { describe, expect, it } from "vitest";
import { identitySchema } from "./schema";

const person = { type: "individual" as const, bvn: "22345678901", nin: "12345678909" };

describe("identitySchema", () => {
  it("accepts an individual with 11 digit numbers", () => {
    expect(identitySchema.safeParse(person).success).toBe(true);
  });

  it("refuses numbers that are not 11 digits", () => {
    expect(identitySchema.safeParse({ ...person, bvn: "123" }).success).toBe(false);
    expect(identitySchema.safeParse({ ...person, nin: "1234567890a" }).success).toBe(false);
  });

  it("asks a business for its name, registration number and contact", () => {
    const result = identitySchema.safeParse({ ...person, type: "business" });

    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual([
      "business_name",
      "registration_number",
      "contact_name",
    ]);
  });
});
