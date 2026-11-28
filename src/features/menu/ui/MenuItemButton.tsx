import {ListItemButton} from "../../../shared/ui";
import {SharedMenuItemIcons, SharedMenuItems} from "../../../utils/enums";
import {getMenuIcon} from "../../../utils/icons";

type MenuItemButtonProps = {
  item: SharedMenuItems;
  icon?: SharedMenuItemIcons;
  open: boolean;
  selected: boolean;
  href?: string;
  onClick?: () => void;
};

export const MenuItemButton = ({
  item,
  icon,
  open,
  selected,
  href,
  onClick,
}: MenuItemButtonProps) => {
  return (
    <ListItemButton
      label={item}
      icon={getMenuIcon(icon)}
      open={open}
      selected={selected}
      href={href}
      onClick={onClick}
    />
  );
};
