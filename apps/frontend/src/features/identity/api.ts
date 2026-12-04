// Endpoints for the identity check.
import { browserApi } from "@/lib/browser-api";
import { userIdentityRoutes } from "@lemonade/api-types/generated";
import type { SubmitIdentityRequest } from "@lemonade/api-types/generated";

export interface IdentityVerification {
  id: string;
  type: "individual" | "business";
  status: "pending" | "approved" | "rejected";
  bvn_last4: string;
  nin_last4: string;
  business_name: string | null;
  registration_number: string | null;
  contact_name: string | null;
  rejection_reason: string | null;
}

export interface IdentityResponse {
  verification: IdentityVerification | null;
  unverified_payout_percent: number;
}

export const identityApi = {
  get: () => browserApi.get<IdentityResponse>(userIdentityRoutes.SHOW),
  submit: (payload: SubmitIdentityRequest) =>
    browserApi.post<{ verification: IdentityVerification }>(userIdentityRoutes.SUBMIT, payload),
};
