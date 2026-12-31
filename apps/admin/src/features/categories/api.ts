// Endpoints for tribe, business and reporting categories over the BFF transport (browserApi).
import { browserApi } from "@/lib/browser-api";
import { adminCategoriesRoutes, buildPath } from "@lemonade/api-types/generated";

export const CATEGORY_TYPES = ["tribes", "business", "report"] as const;
export type CategoryType = (typeof CATEGORY_TYPES)[number];

export interface Category {
  id: string;
  type: CategoryType;
  name: string;
  slug: string;
  description: string | null;
  // Icon key for business categories. Empty means the app picks one from the name.
  icon?: string | null;
  // Member suggestions wait as pending until an admin approves them.
  status: "approved" | "pending";
}

export interface CategoryListResponse {
  type: CategoryType;
  label: string;
  // Icon keys offered for business categories.
  icon_options?: string[];
  categories: Category[];
}

// Mirrors App\Http\Requests\Admin\CategoryRequest.
export interface CategoryPayload {
  type: CategoryType;
  name: string;
  description?: string;
  icon?: string | null;
}

export const categoriesApi = {
  list: (type: CategoryType, search?: string) =>
    browserApi.get<CategoryListResponse>(adminCategoriesRoutes.LIST, {
      params: { type, search: search || undefined },
    }),

  create: (payload: CategoryPayload) =>
    browserApi.post<{ category: Category }>(adminCategoriesRoutes.CREATE, payload),

  update: (id: string, payload: CategoryPayload) =>
    browserApi.patch<{ category: Category }>(
      buildPath(adminCategoriesRoutes.UPDATE, { id }),
      payload,
    ),

  approve: (id: string) =>
    browserApi.post<{ category: Category }>(buildPath(adminCategoriesRoutes.APPROVE, { id })),

  remove: (id: string) =>
    browserApi.delete<{ deleted: boolean }>(buildPath(adminCategoriesRoutes.DELETE, { id })),
};
