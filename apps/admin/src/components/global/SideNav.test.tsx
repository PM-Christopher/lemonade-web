import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/hooks/useNavigation", () => ({ useNavigation: () => ({ pathname: "/users" }) }));
vi.mock("@/hooks/useMenuLinks", () => ({ useMenuLinks: () => [] }));
vi.mock("@/components/global/BrandLogo", () => ({ BrandLogo: () => <span>logo</span> }));

const { default: SideNav } = await import("./SideNav");

describe("SideNav", () => {
  it("sends the logo to the dashboard", () => {
    render(<SideNav />);

    expect(screen.getByRole("link", { name: "Go to dashboard" })).toHaveAttribute("href", "/");
  });
});
