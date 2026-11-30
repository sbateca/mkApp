import {SharedMenuItemIcons, SharedMenuItems} from "../../enums";
import {ApiRoutes, BaseRoutes} from "../baseRoutes";

export const COMPANY_NAME = "Microlab Workspace";
export const MENU_ITEMS = [
  {
    label: SharedMenuItems.CLIENTS,
    actionPath: BaseRoutes.CLIENTS,
    icon: SharedMenuItemIcons.CLIENTS,
  },
  {
    label: SharedMenuItems.SAMPLE_TYPES,
    actionPath: BaseRoutes.SAMPLE_TYPES,
    icon: SharedMenuItemIcons.SAMPLE_TYPES,
  },
  {
    label: SharedMenuItems.ANALYTES,
    actionPath: BaseRoutes.ANALYTES,
    icon: SharedMenuItemIcons.ANALYTES,
  },
  {
    label: SharedMenuItems.ANALYSIS_METHODS,
    actionPath: BaseRoutes.ANALYSIS_METHODS,
    icon: SharedMenuItemIcons.ANALYSIS_METHODS,
  },
  {
    label: SharedMenuItems.CRITERIA,
    actionPath: BaseRoutes.CRITERIAS,
    icon: SharedMenuItemIcons.CRITERIA,
  },
  {
    label: SharedMenuItems.TEST_TYPES,
    actionPath: BaseRoutes.TEST_TYPES,
    icon: SharedMenuItemIcons.TEST_TYPES,
  },
  {
    label: SharedMenuItems.VISITS,
    actionPath: BaseRoutes.VISITS,
    icon: SharedMenuItemIcons.VISITS,
  },
  {
    label: SharedMenuItems.SAMPLES,
    actionPath: BaseRoutes.SAMPLES,
    icon: SharedMenuItemIcons.SAMPLES,
  },
  {
    label: SharedMenuItems.REPORTS,
    actionPath: BaseRoutes.REPORTS,
    icon: SharedMenuItemIcons.REPORTS,
  },
  {
    label: SharedMenuItems.VERIFY_REPORTS,
    actionPath: ApiRoutes.VERIFY_REPORTS,
    href: ApiRoutes.VERIFY_REPORTS,
    icon: SharedMenuItemIcons.VERIFY_REPORTS,
  },
] as const;
export const USER_MENU_LOGOUT = "Logout";
export const MENU_WIDTH = 252;
