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
vi.mock("@/components/connect/useUploadOne", () => ({
  MEDIA_ACCEPT: "image/png",
  useUploadOne: () => ({ upload: vi.fn(), uploading: false }),
}));
vi.mock("@/features/connect/mutations", () => ({
  useFollowMutation: () => ({ mutate: vi.fn(), isPending: false }),
  useGalleryMutations: () => ({ add: { mutateAsync: vi.fn() }, remove: { mutate: vi.fn() } }),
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
  gallery: [],
  tribes: [{ id: "t1", name: "Books Club", image: null }],
  businesses: [],
  events: [],
};
vi.mock("@/features/connect/queries", () => ({
  useProfileQuery: () => ({ data: { profile }, isLoading: false }),
}));

describe("ProfileClient", () => {
  it("shows the default tribe picture when a tribe has none", () => {
    render(<ProfileClient userId="u1" />);

    fireEvent.click(screen.getByRole("tab", { name: "Tribes" }));

    expect(screen.getByText("Books Club")).toBeInTheDocument();
    const tribeLink = screen.getByText("Books Club").closest("a");
    expect(tribeLink?.querySelector("img")?.getAttribute("src")).toContain("tribe_1.png");
  });
});
