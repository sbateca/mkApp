import {useWorkspacePermissions} from "../entities/auth/model/workspacePermissions";
import React, {useEffect} from "react";
import {Box, useMediaQuery} from "@mui/material";
import {Outlet} from "react-router-dom";

import EnvManager from "../config/EnvManager";
import {Header} from "../widgets/Header";
import {COMPANY_NAME, MENU_ITEMS} from "../utils/constants";
import {
  Menu,
  selectCloseMenu,
  selectOpenMenu,
  useMenuStore,
} from "../features/menu";
import {SnackBarContainer} from "../features/snackbar";
import {StyledMainContent} from "./StyledMainContent";
import {ContentStyle, mainTemplateStyle} from "./MainTemplateStyle";

export const AdminLayout = (): React.ReactElement => {
  const {can} = useWorkspacePermissions();
  const isDesktop = useMediaQuery("(min-width:900px)");
  const openMenu = useMenuStore(selectOpenMenu);
  const closeMenu = useMenuStore(selectCloseMenu);

  useEffect(() => {
    if (isDesktop) openMenu();
    else closeMenu();
  }, [isDesktop, openMenu, closeMenu]);

  const apiBaseUrl = (EnvManager.BACKEND_URL ?? "").replace(/\/+$/, "");
  const menuItems = MENU_ITEMS.filter(
    (item) => "href" in item || can(item.actionPath),
  ).map((item) =>
    "href" in item ? {...item, href: apiBaseUrl + item.href} : item,
  );

  return (
    <Box sx={mainTemplateStyle}>
      <Box component="header">
        <Header companyName={COMPANY_NAME} />
      </Box>

      <Menu menuItems={menuItems} />

      <StyledMainContent>
        <Box sx={ContentStyle} data-testid="contentContainer">
          <Outlet />
        </Box>
        <SnackBarContainer />
      </StyledMainContent>
    </Box>
  );
};
