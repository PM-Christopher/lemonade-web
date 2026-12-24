interface UserInterface {
  id: string;
  fullname: string;
  username: string;
  avatar: string;
}

export interface TribeInterface {
  id: number;
  image: string;
  tribe_name: string;
  monetized: number;
  category: string;
  description: string;
  members: number;
  membership_fee: number;
  slug: string;
  owner: boolean;
  // Owner or admin: can approve people, remove members and moderate posts.
  can_manage?: boolean;
  is_admin?: boolean;
  private: boolean;
  status: number;
  threads: number;
  likes: number;
  comments: number;
  hasLiked: boolean;
  has_joined: boolean;
  // A private tribe where the owner lets people in.
  requires_approval?: boolean;
  join_requested?: boolean;
  created_by: string;
  created_at: Date;
  member_list: TribeMemberInterface[];
  // Set for the owner of a paid tribe after asking for it to be deleted.
  deletion_request?: {
    status: "pending" | "approved" | "rejected";
    requested_at: string;
    decision_reason: string | null;
  } | null;
}

export interface TribeMemberInterface {
  id: number;
  role?: "admin" | "member";
  user: UserInterface;
}

interface User {
  id: string;
  fullname: string;
  username: string;
  email: string;
  avatar: string;
  industry: string;
  bio: string;
  socials: string[];
  verified: boolean;
}

interface CreatedBy {
  user: User;
}

interface PollOption {
  id: number;
  content: string;
  vote_count: number;
  vote_percentage: number;
}

interface ThreadPolls {
  id: number;
  title: string;
  options: PollOption[];
  start_at: string;
  end_at: string;
  poll_ended: boolean;
  has_voted: boolean;
  user_vote: {
    id: number;
    option: string;
  } | null;
  total_votes: number;
}

// Matches ThreadCommentResource (backend) — was typed as `string[]` on
// Thread.all_comments, which never matched what postComment/getThreads
// actually return (comment objects).
export interface ThreadComment {
  id: string;
  thread_id: string;
  owner: boolean;
  body: string;
  user_id: string;
  user: {
    fullname: string;
    username: string;
    avatar: string;
    verified: boolean;
  };
  created_at: string;
  likes: number;
  hasLikedComment: boolean;
  edited_at?: string | null;
  children: ThreadComment[];
}

export interface Thread {
  id: string;
  slug?: string | null;
  owner: boolean;
  user: UserInterface;
  topic: string;
  thoughts: string;
  media: string[];
  videos: string[];
  attachments?: { url: string; name: string; type: "audio" | "document" }[];
  tags: string[];
  polls: boolean;
  pinned: boolean;
  hasLiked: boolean;
  bookmarked?: boolean;
  likes: number;
  comments: number;
  all_comments: ThreadComment[];
  visibility?: "tribe" | "public";
  // Paid tips. The total is only filled in for the post's author.
  tips?: { count: number; total_minor: number | null };
  edited_at?: string | null;
  created_at: string;
  created_by: CreatedBy;
  thread_polls: ThreadPolls;
}

/** A thread in the feed, with the tribe it came from. */
export interface FeedThread extends Thread {
  from_joined_tribe: boolean;
  // True when the post is shown because someone paid to promote it.
  promoted?: boolean;
  // Null on a public post, which belongs to no tribe.
  tribe: { id: string; slug: string; name: string; image: string | null } | null;
}
