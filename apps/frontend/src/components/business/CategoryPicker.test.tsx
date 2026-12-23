import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { CategoryPicker } from "./CategoryPicker";

vi.mock("@/components/ui/multi-select", () => ({
  MultiSelect: ({ options }: { options: { value: string }[] }) => (
    <div data-testid="options">{options.map((option) => option.value).join(",")}</div>
  ),
}));

const options = [{ label: "Food", value: "Food" }];

describe("CategoryPicker", () => {
  it("adds a category the member typed and offers it as an option", () => {
    const onChange = vi.fn();
    render(<CategoryPicker options={options} value={[]} onChange={onChange} />);

    fireEvent.change(screen.getByLabelText("Add your own category"), {
      target: { value: "  Drone repair " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));

    expect(onChange).toHaveBeenCalledWith(["Drone repair"]);
    expect(screen.getByTestId("options")).toHaveTextContent("Food,Drone repair");
  });

  it("reuses a listed category instead of adding a copy", () => {
    const onChange = vi.fn();
    render(<CategoryPicker options={options} value={[]} onChange={onChange} />);

    fireEvent.change(screen.getByLabelText("Add your own category"), { target: { value: "food" } });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));

    expect(onChange).toHaveBeenCalledWith(["Food"]);
    expect(screen.getByTestId("options")).toHaveTextContent(/^Food$/);
  });
});
