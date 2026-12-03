import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PostVideos } from "./PostVideos";

describe("PostVideos", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("plays a video muted when it comes on screen and pauses it after", () => {
    let seen: (entries: { isIntersecting: boolean }[]) => void = () => {};
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: typeof seen) {
          seen = callback;
        }
        observe() {}
        disconnect() {}
      },
    );
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});

    const { container } = render(<PostVideos videos={["https://example.test/a.mp4"]} />);
    seen([{ isIntersecting: true }]);
    seen([{ isIntersecting: false }]);

    expect(container.querySelector("video")?.muted).toBe(true);
    expect(play).toHaveBeenCalledOnce();
    expect(pause).toHaveBeenCalledOnce();
  });
});
