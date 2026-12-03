import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { CategoryField } from "./CategoryField";

function Harness({ initial = "" }: { initial?: string }) {
  const [value, setValue] = useState(initial);
  return <CategoryField id="category" options={["Arts"]} value={value} onChange={setValue} />;
}

describe("CategoryField", () => {
  it("takes a category that is not on the list", () => {
    render(<Harness />);

    fireEvent.change(screen.getByLabelText("Category"), { target: { value: "__other__" } });
    fireEvent.change(screen.getByLabelText("Your category"), { target: { value: "Farming" } });

    expect(screen.getByLabelText("Your category")).toHaveValue("Farming");
  });

  it("matches a saved category whatever its capitals", () => {
    render(<Harness initial="arts" />);

    expect(screen.getByLabelText("Category")).toHaveValue("Arts");
    expect(screen.queryByLabelText("Your category")).not.toBeInTheDocument();
  });
});
