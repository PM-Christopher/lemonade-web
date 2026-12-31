// Endpoints for cross-cutting /shared/utilities/* routes.
import { browserApi } from "@/lib/browser-api";
import { sharedUtilitiesRoutes } from "@lemonade/api-types/generated";

export interface Bank {
  id: number;
  name: string;
  slug: string;
  code: string;
}

export interface GetAllBanksResponse {
  banks: Bank[];
}

export interface VerifyAccountResponse {
  account_name: string;
}

export interface UploadFileResponse {
  image: string;
}

export interface UploadMultipleFilesResponse {
  images: string[];
}

// Uploads have no size limit, so a big video gets up to ten minutes.
const UPLOAD_CONFIG = { headers: { "Content-Type": "multipart/form-data" }, timeout: 600_000 };

export interface BusinessCategory {
  id: number;
  name: string;
  slug: string;
  description: string;
  // Icon key an admin picked, if any.
  icon?: string | null;
  // Live businesses in this category.
  business_count?: number;
}

export interface EventCategory {
  id: number;
  name: string;
  slug: string;
  description: string | null;
}

export interface EventCategoriesResponse {
  categories: EventCategory[];
}

export interface Industry {
  id: string;
  name: string;
  slug: string;
}

export interface IndustriesResponse {
  industries: Industry[];
}

export interface BusinessCategoriesResponse {
  categories: BusinessCategory[];
}

export interface LocationsResponse {
  states: { name: string; lgas: string[] }[];
  areas: string[];
}

export const sharedApi = {
  getLocations: () => browserApi.get<LocationsResponse>(sharedUtilitiesRoutes.LOCATIONS),

  getBanks: () => browserApi.get<GetAllBanksResponse>(sharedUtilitiesRoutes.ALL_BANKS),

  getEventCategories: () =>
    browserApi.get<EventCategoriesResponse>(sharedUtilitiesRoutes.EVENT_CATEGORIES),

  getIndustries: () => browserApi.get<IndustriesResponse>(sharedUtilitiesRoutes.INDUSTRIES),

  getBusinessCategories: () =>
    browserApi.get<BusinessCategoriesResponse>(sharedUtilitiesRoutes.BUSINESS_CATEGORIES),

  verifyAccount: (bankCode: string, accountNumber: string) =>
    browserApi.post<VerifyAccountResponse>(sharedUtilitiesRoutes.VERIFY_ACCOUNT, {
      bank_code: bankCode,
      account_number: accountNumber,
    }),

  uploadFile: (formData: FormData) =>
    browserApi.post<UploadFileResponse>(sharedUtilitiesRoutes.UPLOAD, formData, UPLOAD_CONFIG),

  // Audio, PDF and Word files for posts.
  uploadAttachment: (formData: FormData) =>
    browserApi.post<{ url: string; name: string; type: "audio" | "document" }>(
      sharedUtilitiesRoutes.UPLOAD_ATTACHMENT,
      formData,
      UPLOAD_CONFIG,
    ),

  uploadMultipleFiles: (formData: FormData) =>
    browserApi.post<UploadMultipleFilesResponse>(
      sharedUtilitiesRoutes.UPLOAD_MULTIPLE,
      formData,
      UPLOAD_CONFIG,
    ),
};
