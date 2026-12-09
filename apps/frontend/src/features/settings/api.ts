// Endpoints for the settings domain over the BFF transport (browserApi).
import { browserApi } from "@/lib/browser-api";
import {
  userProfileRoutes,
  sharedUtilitiesRoutes,
  userSupportRoutes,
  userWalletRoutes,
  buildPath,
} from "@lemonade/api-types/generated";

export interface UserProfile {
  id: number;
  referred_by: string | null;
  lemon_id: string;
  fullname: string;
  email: string;
  username: string;
  bio: string | null;
  industry: string | null;
  profile_image: string | null;
  status: string;
  verified: boolean;
  skills: string[] | null;
  address: {
    address: string;
    city: string;
    state: string;
    lga?: string | null;
    country: string;
  } | null;
  interests: string[] | null;
  socials: Array<{ name: string; value: string }> | null;
  referral_code: string;
  subscriptions: {
    title: string;
    benefits: {
      verification_badge: boolean;
      tribe_creation: boolean;
      // Missing on older backends, which allow listing for every plan.
      business_listing?: boolean;
      lemon_id: boolean;
      event_creation: boolean;
      ticket_sales_commission: number;
      service_commission: number;
      connection_range: number;
      offline_benefits: boolean;
    };
  } | null;
}

export interface PayoutHistoryItem {
  id: string;
  // True until Lemonade starts processing the payout.
  can_cancel: boolean;
  amount_minor: number;
  amount: string;
  status: string;
  date: string;
}

export interface WalletSettings {
  total_amount_earned_minor: number;
  total_amount_earned: string;
  // Current, unredeemed Points balance — a real separate balance, not spendable until
  // redeemed (see RedeemPointsPayload below). Not included in wallet_balance.
  points_balance: number;
  // Lifetime total from every reward source (referrals and event-affiliate links alike),
  // whether still held as Points or already redeemed — a running history total, not a balance.
  rewards_earned_minor: number;
  rewards_earned: string;
  monetized_tribes_minor: number;
  monetized_tribes: string;
  payout_history: PayoutHistoryItem[];
  withdrawal_threshold_minor: number;
  withdrawal_threshold: string;
  payout_request: boolean;
  // Part of ticket money stays locked until the identity check is approved.
  identity_status: "none" | "pending" | "approved" | "rejected";
  unverified_payout_percent: number;
  locked_minor: number;
  locked: string;
  withdrawable_minor: number;
  withdrawable: string;
}

export interface RewardsHistoryItem {
  amount_minor: number;
  amount: string;
  created_at: string;
}

export interface RewardsHistoryResponse {
  affiliate_history: RewardsHistoryItem[];
}

export interface TribeHistoryItem {
  amount_minor: number;
  amount: string;
  title: string;
  // The paying member's username and the tribe they joined.
  member: string | null;
  tribe_name: string | null;
  created: string;
}

export interface TribeHistoryResponse {
  tribe_history: TribeHistoryItem[];
}

export interface RedeemPointsPayload {
  // Omit to redeem every point currently available.
  points?: number;
  idempotency_key: string;
}

export interface RedeemPointsResponse {
  points_redeemed: number;
  amount_minor: number;
  amount: string;
  currency: string;
  points_balance: number;
}

export interface RequestPayoutPayload {
  amount?: number;
  bank_account_id?: string;
}

export interface RequestPayoutResponse {
  message: string;
  withdrawal_request_id: string;
  amount_minor: number;
  // Server-formatted major units, e.g. "150000.00".
  amount: string;
}

export interface CreateBankAccountPayload {
  bank_name: string;
  account_number: string;
  bank_code: string;
  // Shown while typing; the server saves the name the bank returns.
  account_name: string;
}

export interface BankAccount {
  id: string;
  user_id: string;
  account_name: string;
  account_number: string;
  bank_name: string;
  bank_code: string | null;
}

export interface CreateBankAccountResponse {
  bank_account: BankAccount;
}

export interface BankAccountSummary {
  bank_account:
    | (Pick<BankAccount, "bank_name" | "account_name" | "account_number"> & {
        bank_code?: string | null;
        // False for an older account that payouts cannot reach.
        is_payable?: boolean;
      })
    | null;
}

export interface ReferralSummary {
  referral_code: string;
  // Relative path, e.g. "signup?referral=CODE". Build the full link with appUrl().
  referral_path: string;
  commission_percent: number;
  // What a referrer earns from the subscription fee: first time, and on each renewal.
  subscription_commission_percent: number;
  renewal_commission_percent: number;
}

export interface ReferralActivity {
  total_amount_earned_minor: number;
  total_amount_earned: string;
  total_referrals: number;
  total_subscribed_referrals: number;
}

export interface SupportMessage {
  id: string;
  sender: "admin" | "user";
  message: string | null;
  media: Array<{ type: "image" | "video"; url: string }>;
  read_at: string | null;
  created_at: string;
  edited_at: string | null;
}

export interface SupportMessagePayload {
  message?: string;
  media?: SupportMessage["media"];
}

export interface SupportMessagesResponse {
  messages: SupportMessage[];
}

export const settingsApi = {
  getSupportMessages: () => browserApi.get<SupportMessagesResponse>(userSupportRoutes.MESSAGES),

  getUnreadSupportCount: () => browserApi.get<{ unread: number }>(userSupportRoutes.UNREAD),

  sendSupportTyping: () => browserApi.post<{ message: string }>(userSupportRoutes.TYPING, {}),

  editSupportMessage: (id: string, message: string) =>
    browserApi.patch<{ edited_message: SupportMessage }>(
      buildPath(userSupportRoutes.EDIT, { id }),
      { message },
    ),

  sendSupportMessage: (payload: SupportMessagePayload) =>
    browserApi.post<{ new_message: SupportMessage }>(userSupportRoutes.SEND, payload),

  // Uploads a picture or short video for the chat and returns its address.
  uploadSupportMedia: async (file: File): Promise<SupportMessage["media"][number]> => {
    const formData = new FormData();
    formData.append("file", file);
    const uploaded = await browserApi.post<{ image: string }>(
      sharedUtilitiesRoutes.UPLOAD,
      formData,
      { headers: { "Content-Type": "multipart/form-data" }, timeout: 60_000 },
    );
    return { type: file.type.startsWith("video/") ? "video" : "image", url: uploaded.image };
  },

  getUserProfile: () => browserApi.get<UserProfile>(userProfileRoutes.SHOW),

  getWallet: () => browserApi.get<WalletSettings>(userProfileRoutes.WALLET_SHOW),

  cancelPayout: (id: string) =>
    browserApi.patch<{ message: string; status: string }>(
      buildPath(userProfileRoutes.WALLET_CANCEL_PAYOUT, { id }),
      {},
    ),
  requestPayout: (data: RequestPayoutPayload) =>
    browserApi.post<RequestPayoutResponse>(userProfileRoutes.WALLET_REQUEST_PAYOUT, data),

  getBankAccount: () => browserApi.get<BankAccountSummary>(userProfileRoutes.BANK_ACCOUNT_SHOW),

  createBankAccount: (data: CreateBankAccountPayload) =>
    browserApi.post<CreateBankAccountResponse>(userProfileRoutes.BANK_ACCOUNT_CREATE, data),

  updateBankAccount: (data: CreateBankAccountPayload) =>
    browserApi.patch<CreateBankAccountResponse>(userProfileRoutes.BANK_ACCOUNT_UPDATE, data),

  getReferralSummary: () => browserApi.get<ReferralSummary>(userProfileRoutes.REFERRAL_SHOW),

  getReferralActivity: () => browserApi.get<ReferralActivity>(userProfileRoutes.REFERRAL_ACTIVITY),

  getRewardsHistory: () =>
    browserApi.get<RewardsHistoryResponse>(userWalletRoutes.AFFILIATE_HISTORY),

  getTribeHistory: () => browserApi.get<TribeHistoryResponse>(userWalletRoutes.TRIBE_HISTORY),

  redeemPoints: (data: RedeemPointsPayload) =>
    browserApi.post<RedeemPointsResponse>(userWalletRoutes.REDEEM_POINTS, data),
};
