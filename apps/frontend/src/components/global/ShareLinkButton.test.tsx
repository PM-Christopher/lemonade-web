import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ShareLinkButton } from "./ShareLinkButton";

const dispatch = vi.fn();
vi.mock("@/redux/hook", () => ({ useAppDispatch: () => dispatch }));
vi.mock("@/lib/app-url", () => ({ appUrl: (path: string) => `https://app.test${path}` }));

describe("ShareLinkButton", () => {
  afterEach(() => {
    dispatch.mockReset();
    Object.assign(navigator, { share: undefined });
  });

  it("copies the full link when the device has no share sheet", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { share: undefined, clipboard: { writeText } });
    render(<ShareLinkButton path="/business/b1" title="Bakery" label="Share business" />);

    fireEvent.click(screen.getByRole("button", { name: "Share business" }));

    await waitFor(() => expect(writeText).toHaveBeenCalledWith("https://app.test/business/b1"));
    expect(dispatch).toHaveBeenCalled();
  });

  it("uses the share sheet when there is one", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { share });
    render(<ShareLinkButton path="/business/b1" title="Bakery" label="Share business" />);

    fireEvent.click(screen.getByRole("button", { name: "Share business" }));

    await waitFor(() =>
      expect(share).toHaveBeenCalledWith({ title: "Bakery", url: "https://app.test/business/b1" }),
    );
  });
});
