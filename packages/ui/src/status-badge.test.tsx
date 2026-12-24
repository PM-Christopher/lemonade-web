import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { StatusBadge, statusTone } from "./status-badge";

describe("statusTone", () => {
  it("sorts common words into the same colours everywhere", () => {
    expect(statusTone("Active")).toBe("success");
    expect(statusTone("COMPLETED")).toBe("success");
    expect(statusTone("in-progress")).toBe("warning");
    expect(statusTone("Pending")).toBe("warning");
    expect(statusTone("Suspended")).toBe("danger");
    expect(statusTone("failed")).toBe("danger");
    expect(statusTone("Scheduled")).toBe("info");
    expect(statusTone("something else")).toBe("neutral");
    expect(statusTone(null)).toBe("neutral");
  });
});

describe("StatusBadge", () => {
  it("shows the status as a coloured pill", () => {
    render(<StatusBadge status="Pending" />);

    const badge = screen.getByText("Pending");
    expect(badge).toHaveClass("rounded-full", "bg-orange-50", "text-warning-bold");
  });

  it("can print a different label or force a colour", () => {
    render(<StatusBadge status="ACTIVE" label="Approved" tone="info" />);

    expect(screen.getByText("Approved")).toHaveClass("bg-blue-50");
  });

  it("shows N/A when there is no status", () => {
    render(<StatusBadge status={null} />);

    expect(screen.getByText("N/A")).toBeInTheDocument();
  });
});
