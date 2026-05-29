import { render, screen, fireEvent } from "@testing-library/react";
import { FlagToggle } from "./FlagToggle";

test("renders flag key and reflects enabled state", () => {
  render(<FlagToggle flagKey="search-v2" enabled={true} onToggle={() => {}} />);
  expect(screen.getByText("search-v2")).toBeInTheDocument();
  expect(screen.getByRole("switch")).toBeChecked();
});

test("calls onToggle with the next value when clicked", () => {
  const onToggle = vi.fn();
  render(
    <FlagToggle flagKey="search-v2" enabled={false} onToggle={onToggle} />,
  );
  expect(screen.getByRole("switch")).not.toBeChecked();
  fireEvent.click(screen.getByRole("switch"));
  expect(onToggle).toHaveBeenCalledWith(true);
});
