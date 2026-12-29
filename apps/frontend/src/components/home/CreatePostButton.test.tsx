import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { CreatePostDialog } from "./CreatePostButton";

const modal = vi.hoisted(() => vi.fn());
vi.mock("next/dynamic", () => ({
  default: () => (props: Record<string, unknown>) => {
    modal(props);
    return <div data-testid="composer" />;
  },
}));
vi.mock("@/features/tribes/queries", () => ({
  useTribesQuery: () => ({
    isLoading: false,
    data: {
      tribes: [
        { id: 1, slug: "faith-living", tribe_name: "Faith Living", private: false },
        { id: 2, slug: "open-mic", tribe_name: "Open Mic Night", private: true },
        { id: 3, slug: "naija-history", tribe_name: "Naija History Collective", private: false },
      ],
    },
  }),
}));

const open = () => render(<CreatePostDialog open onOpenChange={vi.fn()} />);
const last = () => modal.mock.calls.at(-1)?.[0];

describe("CreatePostDialog", () => {
  it("filters the tribes as you type", () => {
    open();
    fireEvent.change(screen.getByLabelText("Search your tribes"), { target: { value: "mic" } });

    expect(screen.getByText("Open Mic Night")).toBeInTheDocument();
    expect(screen.queryByText("Faith Living")).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Search your tribes"), { target: { value: "zzz" } });
    expect(screen.getByText(/No tribe matches/)).toBeInTheDocument();
  });

  it("can't continue until somewhere is picked", () => {
    open();

    expect(screen.getByRole("button", { name: "Choose where to post" })).toBeDisabled();
  });

  it("keeps a pick while the search changes and posts to everyone plus the picked tribes", () => {
    open();
    fireEvent.click(screen.getByLabelText(/Everyone/));
    fireEvent.click(screen.getByLabelText(/Faith Living/));
    fireEvent.change(screen.getByLabelText("Search your tribes"), { target: { value: "naija" } });
    fireEvent.click(screen.getByLabelText(/Naija History/));
    fireEvent.click(screen.getByRole("button", { name: "Continue (3 selected)" }));

    expect(last().places).toEqual({
      everyone: true,
      tribes: [
        { id: 1, slug: "faith-living" },
        { id: 3, slug: "naija-history" },
      ],
    });
  });

  it("opens the usual tribe composer when only one tribe is picked", () => {
    open();
    fireEvent.click(screen.getByLabelText(/Open Mic Night/));
    fireEvent.click(screen.getByRole("button", { name: "Continue (1 selected)" }));

    expect(last()).toMatchObject({ tribe_id: 2, tribe_slug: "open-mic" });
    expect(last().places).toBeUndefined();
  });

  it("opens the public composer when only Everyone is picked", () => {
    open();
    fireEvent.click(screen.getByLabelText(/Everyone/));
    fireEvent.click(screen.getByRole("button", { name: "Continue (1 selected)" }));

    expect(last()).toMatchObject({ isPublic: true });
  });
});
