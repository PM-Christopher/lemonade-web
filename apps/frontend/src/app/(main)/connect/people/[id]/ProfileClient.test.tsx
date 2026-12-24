import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ProfileClient from "./ProfileClient";

vi.mock("@/hooks/useNavigation", () => ({
  useNavigation: () => ({ push: vi.fn(), back: vi.fn() }),
}));
vi.mock("@/components/layouts/MainLayout", () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/connect/Modal/ConnectModal", () => ({ default: () => null }));
vi.mock("@/components/connect/Modal/BroadcastModal", () => ({ default: () => null }));
vi.mock("@/components/connect/SafetyNotice", () => ({ default: () => null }));
vi.mock("@/components/global/ReportButton", () => ({ default: () => null }));
vi.mock("@/redux/hook", () => ({ useAppDispatch: () => vi.fn() }));
vi.mock("@/components/connect/useUploadOne", () => ({
  MEDIA_ACCEPT: "image/png",
  useUploadOne: () => ({ upload: vi.fn(), uploading: false }),
}));
vi.mock("@/features/connect/mutations", () => ({
  useFollowMutation: () => ({ mutate: vi.fn(), isPending: false }),
  useGalleryMutations: () => ({ add: { mutateAsync: vi.fn() }, remove: { mutate: vi.fn() } }),
  useGalleryCommentMutations: () => ({
    add: { mutate: vi.fn(), isPending: false },
    remove: { mutate: vi.fn() },
  }),
}));

const profile = {
  id: "u1",
  username: "ada",
  fullname: "Ada N",
  avatar: null,
  industry: null,
  lemon_id: "1",
  bio: null,
  socials: [],
  is_me: false,
  is_following: false,
  connection: "none",
  followers_count: 0,
  following_count: 0,
  gallery: [
    {
      id: "g1",
      url: "https://res.cloudinary.com/demo/image/upload/a.jpg",
      caption: "Sunset",
      created_at: "2026-12-20T10:30:00Z",
      comments_count: 2,
    },
    {
      id: "g2",
      url: "https://res.cloudinary.com/demo/image/upload/b.jpg",
      caption: null,
      created_at: "2026-12-21T10:30:00Z",
      comments_count: 0,
    },
  ],
  tribes: [{ id: "t1", name: "Books Club", image: null }],
  businesses: [],
  events: [],
};
vi.mock("@/features/connect/queries", () => ({
  useProfileQuery: () => ({ data: { profile }, isLoading: false }),
  useGalleryCommentsQuery: () => ({
    data: {
      can_comment: false,
      comments: [
        {
          id: "c1",
          body: "Lovely",
          created_at: "2026-12-22T09:00:00Z",
          can_delete: false,
          user: { id: "u2", fullname: "Bo", username: "bo", profile_image: null },
        },
      ],
    },
    isLoading: false,
  }),
}));

describe("ProfileClient", () => {
  it("shows the default tribe picture when a tribe has none", () => {
    render(<ProfileClient userId="u1" />);

    fireEvent.click(screen.getByRole("tab", { name: "Tribes" }));

    expect(screen.getByText("Books Club")).toBeInTheDocument();
    const tribeLink = screen.getByText("Books Club").closest("a");
    expect(tribeLink?.querySelector("img")?.getAttribute("src")).toContain("tribe_1.png");
  });

  it("opens a photo full screen with its date, comments and arrows", () => {
    render(<ProfileClient userId="u1" />);

    fireEvent.click(screen.getByLabelText("Open gallery item 1"));

    expect(screen.getByText("Lovely")).toBeInTheDocument();
    expect(screen.getByText("Sunset")).toBeInTheDocument();
    expect(screen.getByText("20 Dec 2026", { exact: false })).toBeInTheDocument();
    expect(screen.getByText(/can comment/)).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText("Next image"));
    expect(screen.getByText("21 Dec 2026", { exact: false })).toBeInTheDocument();
  });
});
