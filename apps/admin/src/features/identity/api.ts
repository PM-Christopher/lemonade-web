// Endpoints for reviewing identity checks.
import { browserApi } from "@/lib/browser-api";
import { adminIdentityRoutes, buildPath } from "@lemonade/api-types/generated";

export type IdentityStatus = "pending" | "approved" | "rejected";

export interface IdentityRow {
  id: string;
  type: "individual" | "business";
  status: IdentityStatus;
  user: { id: string; fullname: string | null; email: string | null; avatar: string | null };
  business_name: string | null;
  submitted_at: string;
}

export interface IdentityListResponse {
  items: IdentityRow[];
  page: number;
  per_page: number;
  total: number;
}

export interface IdentityDetail extends IdentityRow {
  bvn: string;
  nin: string;
  bvn_used_elsewhere: boolean;
  nin_used_elsewhere: boolean;
  registration_number: string | null;
  contact_name: string | null;
  rejection_reason: string | null;
}

export type IdentityHistoryItem =
  | {
      event: "submitted";
      at: string;
      details: {
        type: string | null;
        bvn: string | null;
        nin: string | null;
        business_name: string | null;
        registration_number: string | null;
        contact_name: string | null;
      };
      // Fields that differ from the submission before this one.
      changed: string[];
    }
  | { event: "approved" | "rejected"; at: string; reason: string | null; admin: string | null };

export const identityApi = {
  list: (status: IdentityStatus, page: number) =>
    browserApi.get<IdentityListResponse>(adminIdentityRoutes.LIST, { params: { status, page } }),
  show: (id: string) =>
    browserApi.get<{ verification: IdentityDetail; history: IdentityHistoryItem[] }>(
      buildPath(adminIdentityRoutes.SHOW, { id }),
    ),
  approve: (id: string) =>
    browserApi.patch<unknown>(buildPath(adminIdentityRoutes.APPROVE, { id }), {}),
  reject: (id: string, reason: string) =>
    browserApi.patch<unknown>(buildPath(adminIdentityRoutes.REJECT, { id }), { reason }),
};
