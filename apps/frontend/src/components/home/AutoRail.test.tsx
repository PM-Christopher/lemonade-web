import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { AutoRail } from "./AutoRail";

vi.mock("next/link", () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

// jsdom has no layout, so give the row and its cards sizes.
const size = (rowWidth: number, cardsWidth: number) => {
  Object.defineProperty(HTMLElement.prototype, "clientWidth", {
    configurable: true,
    get: () => rowWidth,
  });
  Object.defineProperty(HTMLElement.prototype, "offsetWidth", {
    configurable: true,
    get: () => cardsWidth,
  });
};

const cards = ["One", "Two", "Three"].map((name) => <span key={name}>{name}</span>);

describe("AutoRail", () => {
  afterEach(() => {
    delete (HTMLElement.prototype as unknown as Record<string, unknown>).clientWidth;
    delete (HTMLElement.prototype as unknown as Record<string, unknown>).offsetWidth;
  });

  it("repeats the cards, hidden from readers, when they do not all fit", () => {
    size(300, 900);
    render(
      <AutoRail title="Featured events" href="/event">
        {cards}
      </AutoRail>,
    );

    expect(screen.getAllByText("One")).toHaveLength(2);
    expect(screen.getAllByText("One")[1].closest("[aria-hidden='true']")).not.toBeNull();
  });

  it("does not repeat the cards when they all fit", () => {
    size(900, 300);
    render(
      <AutoRail title="Featured events" href="/event">
        {cards}
      </AutoRail>,
    );

    expect(screen.getAllByText("One")).toHaveLength(1);
  });
});
