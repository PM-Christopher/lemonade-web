import { z } from "zod";

// Mirrors SubmitIdentityRequest on the backend.
const elevenDigits = (label: string) =>
  z
    .string()
    .trim()
    .regex(/^\d{11}$/, `The ${label} must be 11 digits.`);

export const identitySchema = z
  .object({
    type: z.enum(["individual", "business"]),
    bvn: elevenDigits("BVN"),
    nin: elevenDigits("NIN"),
    business_name: z.string().trim().max(150).optional(),
    registration_number: z.string().trim().max(30).optional(),
    contact_name: z.string().trim().max(150).optional(),
  })
  .superRefine((value, context) => {
    if (value.type !== "business") return;
    const required = {
      business_name: "Enter the business name.",
      registration_number: "Enter the registration number.",
      contact_name: "Enter the contact person's name.",
    } as const;
    for (const [field, message] of Object.entries(required)) {
      if (!value[field as keyof typeof required]) {
        context.addIssue({ code: "custom", path: [field], message });
      }
    }
  });

export type IdentityInput = z.infer<typeof identitySchema>;
