export interface BusinessInterface {
  id: number;
  slug?: string | null;
  name: string;
  image: string;
  service_rate: number;
  services: string[];
  rating: number;
  featured: number;
  gallery: string[];
  description: string;
  reviews: string | null;
  categories: string[];
  phone_number: string;
  email: string;
  website_url: string;
  city: string;
  country: string;
  hasBoost: boolean;
  // Largest live discount across the business's offers, as a percentage.
  best_discount?: number | null;
  owner: boolean;
  hasActiveServiceRequest: boolean;
  // PENDING, REJECTED, SUSPENDED, INACTIVE or ACTIVE.
  status?: string;
  rejection_reason?: string | null;
  // Confirmed live against BusinessResource — was missing entirely (every
  // consumer read it off an `any`-typed object before this migration).
  boost?: {
    full_start_date: string;
    full_end_date: string;
    start_date: string;
    start_time: string;
    duration: number | null;
  } | null;
}

/** A priced service a business lists. Prices are in kobo. */
export interface BusinessOffer {
  id: string;
  title: string;
  description: string | null;
  duration: string | null;
  price: number;
  discount_price: number | null;
  discount_ends_at: string | null;
  current_price: number;
  discount_percent: number | null;
  media: string[];
}
