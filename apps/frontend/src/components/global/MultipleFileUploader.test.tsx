import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/redux/hook", () => ({ useAppDispatch: () => vi.fn() }));
vi.mock("@/features/shared/api", () => ({ sharedApi: { uploadMultipleFiles: vi.fn() } }));

const { default: MultipleFileUploader } = await import("./MultipleFileUploader");

const photos = [
  "https://res.cloudinary.com/demo/image/upload/a.jpg",
  "https://res.cloudinary.com/demo/image/upload/b.jpg",
];

describe("MultipleFileUploader", () => {
  it("opens an uploaded photo large and steps to the next one without closing", () => {
    render(
      <MultipleFileUploader
        setField={{ setFieldValue: vi.fn() }}
        images={photos}
        title="Add photos"
        type="business"
      />,
    );

    fireEvent.click(screen.getAllByLabelText("View image larger")[0]!);
    expect(screen.getByText("1 / 2")).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText("Next image"));
    expect(screen.getByText("2 / 2")).toBeInTheDocument();
  });
});
