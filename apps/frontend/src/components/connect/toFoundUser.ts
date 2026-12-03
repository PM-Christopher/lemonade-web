import type { FoundUser } from "@/features/connect/api";

type Person = {
  id: string;
  username: string;
  industry: string | null;
  lemon_id: string;
  avatar: string | null;
  fullname?: string;
  bio?: string | null;
};

/** Shapes a profile or map pin the way the connect request dialog expects. */
export function toFoundUser(person: Person): FoundUser {
  return {
    id: person.id,
    username: person.username,
    fullname: person.fullname ?? person.username,
    industry: person.industry,
    lemon_id: person.lemon_id,
    short_lemon_id: person.lemon_id,
    long_lemon_id: `Lemon ${person.lemon_id}`,
    bio: person.bio ?? null,
    socials: [],
    profile_image: person.avatar,
    distance_km: null,
    hasConnected: false,
  };
}
