// Endpoints for the events domain over the BFF transport (browserApi).
import { browserApi } from "@/lib/browser-api";
import {
  userEventsRoutes,
  buildPath,
  type QuoteEventTicketsRequest,
} from "@lemonade/api-types/generated";
import type { SetAffiliateCodeRequest } from "@lemonade/api-types/generated";
import type {
  EventInterface,
  TicketInterface,
  GuestListCardProps,
  PromotionInterface,
  MyTicketInterface,
  EventTicketInterface,
} from "@/interfaces/EventInterface";
import { EVENTS_PAGE_SIZE } from "./pageSize";

// Transaction meta saved when paying to promote an event (backend PromoteEvent).
export interface PromotionPaymentMeta {
  promo?: { name?: string; price?: number };
  promotion?: { promotion_date?: string };
}

// How many people saved a collection, and whether the viewer did.
export interface CollectionSaves {
  saved: boolean;
  saves: number;
}

// Sent when a list is asked for by page.
export interface PageMeta {
  total: number;
  has_more: boolean;
}

export interface EventsListResponse {
  this_week: EventInterface[];
  upcoming: EventInterface[];
  trending: EventInterface[];
  meta?: PageMeta;
}

// The owner-only fields GetUserEvent adds on top of the base event shape
// when the viewer owns the event (see the action's `$event['user_id'] ===
// $user->id` branch) — absent entirely for a non-owner viewer.
interface EventOwnerBreakdown {
  sales_revenue: number;
  tickets_sold: { sold: number; count: number };
  checkins: { percentage: number; count: number; total: number };
}

interface EventTicketBreakdownRow {
  name: string;
  stock: number;
  price?: number;
  bought?: number;
  percentage_sold?: number;
  checked_id?: number;
  checkin_count?: number;
  stock_type: string;
}

export interface EventDetailResponse {
  event: EventInterface & {
    breakdown?: EventOwnerBreakdown;
    sales_revenue?: {
      sales_revenue_breakdown: EventTicketBreakdownRow[];
      tickets_sold_breakdown: EventTicketBreakdownRow[];
      tickets_checkins_breakdown: EventTicketBreakdownRow[];
    };
    promotion?: {
      id: number;
      name: string;
      price: number;
      image: string;
      status: string;
      promotion_date: string;
      breakdown: string[];
    }[];
  };
}

export interface CreateEventPayload {
  event: Record<string, unknown> | unknown;
  tickets?: unknown[];
}

export interface UpdateEventPayload {
  event: Record<string, unknown>;
}

export interface EventTicketsResponse {
  tickets: unknown[];
}

export interface EditEventTicketsPayload {
  tickets: unknown[];
}

export interface OrganizerEventsResponse {
  upcoming: EventInterface[];
  past: EventInterface[];
  drafts: EventInterface[];
  pending: EventInterface[];
  rejected: EventInterface[];
  suspended?: EventInterface[];
}

export interface AffiliateEventsResponse {
  events: EventInterface[];
}

// See the file-level note above — this really is an array with one entry.
export type AffiliateDashboardResponse = [
  {
    total_commission: number;
    tickets_sold: number;
    promotions: EventInterface[];
    find_events: EventInterface[];
    meta?: PageMeta;
  },
];

// What a shared event link shows to anyone, signed in or not.
export interface PublicEvent {
  id: string;
  slug: string;
  event_name: string;
  event_image: string | null;
  event_description: string | null;
  category: string | null;
  event_type: string | null;
  location: string | null;
  start_date: string;
  end_date: string;
  time_zone: string | null;
  organizer: string | null;
  minimum_price: number;
  share_link: string;
}

export interface PublicEventResponse {
  event: PublicEvent;
  tickets: TicketInterface[];
}

export interface TicketRecipient {
  id: string;
  fullname: string | null;
  username: string | null;
  profile_image: string | null;
}

export interface EventTicketDataResponse {
  event: EventInterface;
  tickets: TicketInterface[];
}

export interface GuestListResponse {
  guest_list: GuestListCardProps[];
}

export interface GuestSearchResponse {
  guest_list: GuestListCardProps[];
  meta: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

// One guest's check-in card (backend GetEventGuest / CheckInEventGuest).
export interface GuestDetails {
  id: number;
  checked_in?: boolean;
  event?: {
    name?: string;
    start_date?: string;
    start_time?: string;
    end_time?: string;
  };
  user?: { name?: string; email?: string };
  ticket?: { ticket_id?: string; ticket_name?: string };
}

export interface GuestDetailsResponse {
  guest_details: GuestDetails;
}

export interface PromotionsResponse {
  promotions: PromotionInterface[];
}

export interface PayForPromotionPayload {
  promo: number | undefined;
  unit: number;
  promotion_date: string;
  redirect_url: string;
}

export interface PayForPromotionResponse {
  authorization_url: string;
  reference: string;
}

export interface EventPromotionResponse {
  promotion: unknown;
}

// AFFILIATE/{id} — the frontend's own thunk calls this `getProgram`, but the
// backend action is GetAffiliateEvent: agent-facing event detail plus the
// viewer's own affiliate commission/ticket-sold breakdown for it.
export interface AffiliateEventDetailResponse {
  events: EventInterface & {
    isAffiliate: boolean;
    affiliate_link?: string;
    // The code the agent chose, if any.
    referral_code?: string | null;
    breakdown?: { total_commissions: number; ticket_sold: number };
    commissions?: unknown[];
    ticket_sold?: unknown[];
  };
}

export interface GenerateAffiliateLinkResponse {
  affiliate_program: unknown;
  generated_link: string;
  referral_id: string;
  events: AffiliateEventDetailResponse["events"];
}

export interface SearchAffiliateEventsResponse {
  events: EventInterface[];
}

export interface SearchEventsResponse {
  events: EventInterface[];
}

export interface FilterEventsPayload {
  category: string;
  period: string;
  start_date: string;
  end_date: string;
  location: string;
  state?: string;
  lga?: string;
  area?: string;
}

export interface FilterEventsResponse {
  events: EventInterface[];
}

export interface PaymentSettingResponse {
  payment_setting: { type: string } | null;
}

export interface BuyTicketPayload {
  tickets?: { id: string; quantity: number }[];
  assigned_tickets?: {
    id: string;
    quantity: number;
    fullname?: string;
    email?: string;
    // Username or lemon id of a member who gets the ticket.
    recipient?: string;
  }[];
  assign_multiple: boolean;
  fullname: string;
  email: string;
  redirect_url: string;
  referral: string | null;
}

export interface BuyTicketResponse {
  completed?: boolean;
  payment_url?: string;
  order_id?: number | string;
}

// Mirrors the backend TicketQuoteResource. Every figure is server-priced.
export interface TicketQuoteLine {
  ticket_id: string;
  name: string;
  quantity: number;
  unit_price_minor: number;
  unit_price_display: string;
  unit_fee_minor: number;
  unit_fee_display: string;
  subtotal_minor: number;
  subtotal_display: string;
  fees_minor: number;
  fees_display: string;
  total_minor: number;
  total_display: string;
}

export interface TicketQuoteResponse {
  event_id: string;
  currency: string;
  lines: TicketQuoteLine[];
  subtotal_minor: number;
  subtotal_display: string;
  fees_minor: number;
  fees_display: string;
  total_minor: number;
  total_display: string;
}

export interface MyTicketsResponse {
  upcoming: MyTicketInterface[];
  past: MyTicketInterface[];
}

export interface MyTicketResponse {
  ticket: EventTicketInterface[];
}

export const eventsApi = {
  // ATTENDEES_LIST — the public "discover events" list (this_week/upcoming/trending).
  getEvents: (page = 1) =>
    browserApi.get<EventsListResponse>(userEventsRoutes.ATTENDEES_LIST, {
      params: { page, per_page: EVENTS_PAGE_SIZE },
    }),

  getEvent: (id: number | string) =>
    browserApi.get<EventDetailResponse>(buildPath(userEventsRoutes.SHOW, { id })),

  createEvent: (data: CreateEventPayload) =>
    browserApi.post<EventDetailResponse>(userEventsRoutes.CREATE, data),

  updateEvent: (id: number | string, data: UpdateEventPayload) =>
    browserApi.put<EventDetailResponse>(buildPath(userEventsRoutes.UPDATE, { id }), data),

  publishEvent: (id: number | string) =>
    browserApi.patch<EventDetailResponse>(buildPath(userEventsRoutes.PUBLISH, { id })),

  deleteEvent: (id: number | string) =>
    browserApi.delete<{ deleted: boolean }>(buildPath(userEventsRoutes.DELETE, { id })),

  getEventTickets: (id: number | string) =>
    browserApi.get<EventTicketsResponse>(buildPath(userEventsRoutes.EVENT_TICKETS, { id })),

  editEventTickets: (id: number | string, data: EditEventTicketsPayload) =>
    browserApi.patch<EventTicketsResponse>(buildPath(userEventsRoutes.EDIT_TICKETS, { id }), data),

  getOrganizerEvents: () => browserApi.get<OrganizerEventsResponse>(userEventsRoutes.LIST),

  getPaymentSetting: () =>
    browserApi.get<PaymentSettingResponse>(userEventsRoutes.PAYMENT_SETTING_SHOW),

  updatePaymentSetting: (data: { type: string }) =>
    browserApi.patch<PaymentSettingResponse>(userEventsRoutes.PAYMENT_SETTING_UPDATE, data),

  filterEvents: (data: FilterEventsPayload) =>
    browserApi.get<FilterEventsResponse>(userEventsRoutes.FILTER, {
      params: data,
    }),

  getReminders: () => browserApi.get<{ event_ids: string[] }>(userEventsRoutes.REMINDERS),

  toggleReminder: (id: number | string) =>
    browserApi.post<{ reminding: boolean }>(buildPath(userEventsRoutes.REMINDER, { id }), {}),

  getCollection: (slug: string) =>
    browserApi.get<CollectionSaves>(buildPath(userEventsRoutes.COLLECTION, { slug })),

  toggleCollectionSave: (slug: string) =>
    browserApi.post<CollectionSaves>(buildPath(userEventsRoutes.COLLECTION_SAVE, { slug }), {}),

  searchEvents: (data: { search: string }) =>
    browserApi.post<SearchEventsResponse>(userEventsRoutes.SEARCH, data),

  getAffiliateEvents: () =>
    browserApi.get<AffiliateEventsResponse>(userEventsRoutes.AFFILIATE_LIST),

  getAffiliateEvent: (id: number | string) =>
    browserApi.get<AffiliateEventDetailResponse>(
      buildPath(userEventsRoutes.AFFILIATE_SHOW, { id }),
    ),

  getAffiliateData: (page = 1) =>
    browserApi.get<AffiliateDashboardResponse>(userEventsRoutes.AFFILIATE_DATA, {
      params: { page, per_page: EVENTS_PAGE_SIZE },
    }),

  setAffiliateCode: (id: number | string, data: SetAffiliateCodeRequest) =>
    browserApi.patch<{ referral_code: string; affiliate_link: string }>(
      buildPath(userEventsRoutes.AFFILIATE_CODE, { id }),
      data,
    ),

  generateAffiliateLink: (id: number | string) =>
    browserApi.post<GenerateAffiliateLinkResponse>(
      buildPath(userEventsRoutes.AFFILIATE_GENERATE_LINK, { id }),
    ),

  searchAffiliateEvents: (data: { search: string }) =>
    browserApi.post<SearchAffiliateEventsResponse>(userEventsRoutes.SEARCH_AFFILIATE, data),

  getPromotions: () => browserApi.get<PromotionsResponse>(userEventsRoutes.PROMOTIONS),

  payForPromotion: (id: number | string, data: PayForPromotionPayload) =>
    browserApi.post<PayForPromotionResponse>(buildPath(userEventsRoutes.PROMOTE, { id }), data),

  getEventPromotion: (id: number | string, promotionId: number | string) =>
    browserApi.get<EventPromotionResponse>(
      buildPath(userEventsRoutes.EVENT_PROMOTION, {
        id,
        promo_id: promotionId,
      }),
    ),

  buyTicket: (eventId: number | string, data: BuyTicketPayload) =>
    browserApi.post<BuyTicketResponse>(
      buildPath(userEventsRoutes.ATTENDEES_ASSIGN_TICKETS, { id: eventId }),
      data,
    ),

  // Prices a selection exactly as checkout will charge it.
  getTicketQuote: (eventId: number | string, data: QuoteEventTicketsRequest) =>
    browserApi.post<TicketQuoteResponse>(
      buildPath(userEventsRoutes.ATTENDEES_TICKET_QUOTE, { id: eventId }),
      data,
    ),

  // A member found by username or lemon id, to give a ticket to.
  findTicketRecipient: (q: string) =>
    browserApi.get<{ user: TicketRecipient }>(userEventsRoutes.ATTENDEES_FIND_RECIPIENT, {
      params: { q },
    }),

  getEventTicketData: (id: number | string) =>
    browserApi.get<EventTicketDataResponse>(buildPath(userEventsRoutes.ATTENDEES_TICKETS, { id })),

  getGuestList: (id: number | string) =>
    browserApi.get<GuestListResponse>(buildPath(userEventsRoutes.GUEST_LIST, { id })),

  getGuestListDetails: (id: number | string, guestId: number | string) =>
    browserApi.get<GuestDetailsResponse>(
      buildPath(userEventsRoutes.GUEST_DETAILS, { id, guest_id: guestId }),
    ),

  scanTicket: (id: number | string, code: string) =>
    browserApi.post<GuestDetailsResponse>(buildPath(userEventsRoutes.SCAN_TICKET, { id }), {
      code,
    }),

  checkInGuest: (id: number | string, guestId: number | string) =>
    browserApi.patch<GuestDetailsResponse>(
      buildPath(userEventsRoutes.CHECK_IN, { id, guest_id: guestId }),
    ),

  guestSearch: (id: number | string, q: string) =>
    browserApi.post<GuestSearchResponse>(
      buildPath(userEventsRoutes.SEARCH_GUEST_LIST, { id }),
      null,
      { params: { q } },
    ),

  getMyTickets: () => browserApi.get<MyTicketsResponse>(userEventsRoutes.ATTENDEES_MY_TICKETS),

  getMyTicket: (id: number | string) =>
    browserApi.get<MyTicketResponse>(buildPath(userEventsRoutes.ATTENDEES_MY_TICKET, { id })),
};
