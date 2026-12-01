import {render, screen} from "@testing-library/react";
import {SideSection} from "./SideSection";

describe("SideSection", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders children when isOpen is true", () => {
    const isOpen = true;
    render(
      <SideSection isOpen={isOpen}>
        <div>Test Child</div>
      </SideSection>,
    );

    const childElement = screen.getByText("Test Child");
    expect(childElement).toBeInTheDocument();
  });

  test("does not render children when isOpen is false", () => {
    const isOpen = false;
    render(
      <SideSection isOpen={isOpen}>
        <div>Test Child</div>
      </SideSection>,
    );

    const childElement = screen.queryByText("Test Child");
    expect(childElement).not.toBeInTheDocument();
  });
});
