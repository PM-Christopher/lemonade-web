import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";

vi.mock("next/navigation", () => ({ usePathname: () => "/tribe" }));
vi.mock("../../pageLinks", () => ({
  navLinks: [{ path: "/tribe", title: "tribe" }],
}));

const { MenuStateProvider, usePersistentMenuState } = await import("./MenuStateProvider");

function Probe() {
  const { getActive } = usePersistentMenuState();
  return <p>tribe tab: {getActive("tribe")}</p>;
}

describe("MenuStateProvider", () => {
  beforeEach(() => window.localStorage.clear());

  it("opens the tribe page on Feed the first time", () => {
    render(
      <MenuStateProvider>
        <Probe />
      </MenuStateProvider>,
    );

    expect(screen.getByText("tribe tab: feed")).toBeInTheDocument();
  });

  it("remembers a newer tribe tab such as Saved, and drops the old Mine tab", async () => {
    window.localStorage.setItem(
      "menu_state_v1",
      JSON.stringify({
        selectedMenu: "tribe",
        menuState: [{ menuTitle: "tribe", menuOption: [], active: "saved" }],
      }),
    );
    const { unmount } = render(
      <MenuStateProvider>
        <Probe />
      </MenuStateProvider>,
    );
    await waitFor(() => expect(screen.getByText("tribe tab: saved")).toBeInTheDocument());
    unmount();

    window.localStorage.setItem(
      "menu_state_v1",
      JSON.stringify({
        selectedMenu: "tribe",
        menuState: [{ menuTitle: "tribe", menuOption: [], active: "mine" }],
      }),
    );
    render(
      <MenuStateProvider>
        <Probe />
      </MenuStateProvider>,
    );
    await waitFor(() => expect(screen.getByText("tribe tab: feed")).toBeInTheDocument());
  });
});
