import {fireEvent, screen} from "@testing-library/react";
import {renderMenu, updateUseMenu} from "./Menu.test.page";

describe("Menu component", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should render the menu with the elements passed by arguments successfully", () => {
    updateUseMenu(true);
    const {reportsItem, samplesItem} = renderMenu();

    expect(reportsItem).toBeVisible();
    expect(samplesItem).toBeVisible();
  });

  it("opens report verification through a public link", () => {
    updateUseMenu(true);
    renderMenu();

    const link = screen.getByRole("link", {name: "Verify report"});
    expect(link).toHaveAttribute(
      "href",
      "http://example.com/api/verify/reports",
    );
    expect(link).toHaveAttribute("target", "_blank");
  });

  it("should not show the menu items when it is closed", () => {
    updateUseMenu(false);
    const {reportsItem, samplesItem} = renderMenu();

    expect(reportsItem).not.toBeVisible();
    expect(samplesItem).not.toBeVisible();
  });

  it("should keep the menu icons visible when it is closed", () => {
    updateUseMenu(false);
    const {reportsIcon, samplesIcon} = renderMenu();

    expect(reportsIcon).toBeVisible();
    expect(samplesIcon).toBeVisible();
  });

  it("should keep selected state for the current route", () => {
    updateUseMenu(true);
    const {samplesButton} = renderMenu();

    expect(samplesButton).toHaveClass("Mui-selected");
  });

  it("should update selected state when a menu item is clicked", () => {
    updateUseMenu(true);
    const {reportsButton} = renderMenu();

    fireEvent.click(reportsButton);

    expect(reportsButton).toHaveClass("Mui-selected");
  });
});
