import { render, screen } from "@testing-library/react";
import HomePage from "@/app/page";

test("renders player count display", () => {
  render(<HomePage />);
  expect(screen.getByText(/Players Online/i)).toBeInTheDocument();
});
