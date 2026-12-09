import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import TribeCard from "./TribeCard";
import type { TribeInterface } from "@/interfaces/TribeInterface";

vi.mock("@/hooks/useNavigation", () => ({ useNavigation: () => ({ push: vi.fn() }) }));
vi.mock("@/components/global/FallbackImage", () => ({ FallbackImage: () => <span /> }));
vi.mock("next/image", () => ({ default: () => <span /> }));

const tribe = (extra: Partial<TribeInterface>) =>
  ({
    id: 1,
    tribe_name: "Chess Club",
    slug: "chess",
    likes: 0,
    comments: 0,
    ...extra,
  }) as TribeInterface;

describe("dashboard TribeCard", () => {
  it("marks a paid tribe with its fee before anyone opens it", () => {
    render(
      <TribeCard tribe={tribe({ monetized: 1, membership_fee: "1000.00" as unknown as number })} />,
    );

    expect(screen.getByText("Paid · ₦1,000")).toBeInTheDocument();
  });

  it("marks a free tribe as free to join", () => {
    render(<TribeCard tribe={tribe({ monetized: 0 })} />);

    expect(screen.getByText("Free to join")).toBeInTheDocument();
  });
});
