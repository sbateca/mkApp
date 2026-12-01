import {render, screen} from "@testing-library/react";
import {ListItemButton} from "./ListItemButton";
import {SharedMenuItems} from "../../../utils/enums";

export const mockData = {
  label: SharedMenuItems.SAMPLES,
  selectedMenuItem: SharedMenuItems.SAMPLES,
  setSelectedMenuItem: jest.fn(),
  toggleMenu: jest.fn(),
};

export const setupMocks = () => {
  jest.mock("../../../utils/hooks", () => ({
    useMenu: {
      selectedMenuItem: mockData.selectedMenuItem,
      setSelectedMenuItem: mockData.setSelectedMenuItem,
      toggleMenu: mockData.toggleMenu,
    },
  }));
};

export const renderListItemButton = async (icon?: React.ReactNode) => {
  render(<ListItemButton label={mockData.label} icon={icon} />);
  return {
    itemButton: screen.getByRole("button"),
    menuIcon: screen.queryByTestId("menu-icon"),
    tooltipTarget: screen.getByLabelText(mockData.label),
  };
};
