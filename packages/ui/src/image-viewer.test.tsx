import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { ImageViewer } from "./image-viewer";

const items = [
  { key: "a", src: "https://cdn.test/a.png", alt: "First" },
  { key: "b", src: "https://cdn.test/b.png", alt: "Second" },
  { key: "c", src: "https://cdn.test/c.png", alt: "Third" },
];

describe("ImageViewer", () => {
  it("shows nothing while closed", () => {
    render(<ImageViewer items={items} index={null} onIndexChange={vi.fn()} onClose={vi.fn()} />);

    expect(screen.queryByAltText("First")).toBeNull();
  });

  it("steps forward and back without closing", () => {
    const onIndexChange = vi.fn();
    render(<ImageViewer items={items} index={0} onIndexChange={onIndexChange} onClose={vi.fn()} />);

    fireEvent.click(screen.getByLabelText("Next image"));
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    fireEvent.click(screen.getByLabelText("Previous image"));
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
  });

  it("fades the old picture out before the next one fades in", () => {
    vi.useFakeTimers();
    const { rerender } = render(
      <ImageViewer items={items} index={0} onIndexChange={vi.fn()} onClose={vi.fn()} />,
    );
    expect(screen.getByAltText("First")).toBeInTheDocument();

    rerender(<ImageViewer items={items} index={1} onIndexChange={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByTestId("viewer-media")).toHaveClass("opacity-0");
    expect(screen.getByAltText("First")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(screen.getByTestId("viewer-media")).toHaveClass("opacity-100");
    expect(screen.getByAltText("Second")).toBeInTheDocument();
    vi.useRealTimers();
  });

  it("moves with the arrow keys", () => {
    const onIndexChange = vi.fn();
    render(<ImageViewer items={items} index={1} onIndexChange={onIndexChange} onClose={vi.fn()} />);

    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(onIndexChange).toHaveBeenLastCalledWith(0);
  });

  it("hides the arrows for a single picture and shows the panel", () => {
    render(
      <ImageViewer
        items={[items[0]!]}
        index={0}
        onIndexChange={vi.fn()}
        onClose={vi.fn()}
        renderPanel={(item) => <p>Details for {item.alt}</p>}
      />,
    );

    expect(screen.queryByLabelText("Next image")).toBeNull();
    expect(screen.getByText("Details for First")).toBeInTheDocument();
  });

  it("closes from the close button", () => {
    const onClose = vi.fn();
    render(<ImageViewer items={items} index={0} onIndexChange={vi.fn()} onClose={onClose} />);

    fireEvent.click(screen.getByLabelText("Close image preview"));
    expect(onClose).toHaveBeenCalled();
  });

  it("ignores arrow keys while typing in a field", () => {
    const onIndexChange = vi.fn();
    render(
      <ImageViewer
        items={items}
        index={1}
        onIndexChange={onIndexChange}
        onClose={vi.fn()}
        renderPanel={() => <input aria-label="Comment" />}
      />,
    );

    fireEvent.keyDown(screen.getByLabelText("Comment"), { key: "ArrowRight" });
    expect(onIndexChange).not.toHaveBeenCalled();
  });

  it("draws custom media and ignores other keys", () => {
    const onIndexChange = vi.fn();
    render(
      <ImageViewer
        items={items}
        index={0}
        onIndexChange={onIndexChange}
        onClose={vi.fn()}
        renderMedia={(item) => <video aria-label={item.alt} />}
      />,
    );

    expect(screen.getByLabelText("First")).toBeInTheDocument();
    expect(screen.getByText("1 / 3")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "a" });
    expect(onIndexChange).not.toHaveBeenCalled();
  });

  it("shows nothing when the index points past the list", () => {
    render(<ImageViewer items={items} index={9} onIndexChange={vi.fn()} onClose={vi.fn()} />);

    expect(screen.queryByLabelText("Close image preview")).toBeNull();
  });
});
