import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import UserInfoModal from "./UserInfoModal";

vi.mock("@/images/icons/close.svg", () => ({ default: () => <span /> }));
vi.mock("@/components/global/SocialLinks", () => ({ SocialLinks: () => null }));

const profile = vi.hoisted(() => ({ value: { is_me: false, is_following: false } }));
const setFollow = vi.fn();

vi.mock("@/features/connect/queries", () => ({
  useProfileQuery: () => ({ data: { profile: profile.value } }),
}));
vi.mock("@/features/connect/mutations", () => ({
  useFollowMutation: () => ({ mutate: setFollow, isPending: false }),
}));

const userInfo = { receiver: { id: "u2", username: "ada", lemon_id: "7" } };

describe("UserInfoModal", () => {
  it("lets you follow the person you are chatting with", () => {
    profile.value = { is_me: false, is_following: false };
    render(<UserInfoModal isOpen toggle={vi.fn()} userInfo={userInfo} />);

    fireEvent.click(screen.getByRole("button", { name: "Follow" }));

    expect(setFollow).toHaveBeenCalledWith(true);
  });

  it("offers Unfollow when you already follow them", () => {
    profile.value = { is_me: false, is_following: true };
    render(<UserInfoModal isOpen toggle={vi.fn()} userInfo={userInfo} />);

    fireEvent.click(screen.getByRole("button", { name: "Unfollow" }));

    expect(setFollow).toHaveBeenCalledWith(false);
  });
});
