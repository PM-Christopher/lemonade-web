import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ConnectCard } from "./ConnectCard";

let map: { on_map: boolean; users: unknown[] } | undefined;

vi.mock("@/features/connect/queries", () => ({ useMapQuery: () => ({ data: map }) }));

describe("ConnectCard", () => {
  it("counts the users nearby", () => {
    map = { on_map: true, users: [{}, {}] };
    render(<ConnectCard enabled />);

    expect(screen.getByText("2 users are nearby on the map.")).toBeInTheDocument();
  });

  it("invites a user who is not on the map to join it", () => {
    map = { on_map: false, users: [] };
    render(<ConnectCard enabled />);

    expect(screen.getByText("Join the map to see who is nearby.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open the map" })).toBeInTheDocument();
  });
});
