import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LocationFields } from "./LocationFields";
import { PlaceFilter } from "./PlaceFilter";

vi.mock("@/features/shared", () => ({
  useLocationsQuery: () => ({
    data: {
      states: [{ name: "Lagos", lgas: ["Ikeja", "Eti-Osa"] }],
      areas: ["Lagos Island"],
    },
  }),
}));

describe("location pickers", () => {
  it("clears the local government when the state changes", () => {
    const onChange = vi.fn();
    render(<LocationFields idPrefix="x" state="" lga="" onChange={onChange} />);

    expect(screen.getByLabelText("Local government")).toBeDisabled();
    fireEvent.change(screen.getByLabelText("State"), { target: { value: "Lagos" } });

    expect(onChange).toHaveBeenCalledWith({ state: "Lagos", lga: "" });
  });

  it("filters by a popular area or by a state", () => {
    const onChange = vi.fn();
    render(<PlaceFilter value={{}} onChange={onChange} className="" />);
    const select = screen.getByLabelText("Filter by location");

    fireEvent.change(select, { target: { value: "area:Lagos Island" } });
    fireEvent.change(select, { target: { value: "Lagos" } });

    expect(onChange.mock.calls).toEqual([[{ area: "Lagos Island" }], [{ state: "Lagos" }]]);
  });
});
