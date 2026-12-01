import {useInterfaceTranslation} from "../../../shared/i18n/useInterfaceTranslation";
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from "@mui/material";
import {useWorkspacePermissions} from "../../../entities/auth/model/workspacePermissions";
import {isVisitExpired, Visit} from "../../../entities/visit";
import {BaseRoutes} from "../../../utils/constants/baseRoutes";
import {useVisitsPage} from "../model/useVisitsPage";
import {VisitActionDialog} from "./VisitActionDialog";
import {VisitsCalendar} from "./VisitsCalendar";
import {VisitSummary} from "./VisitSummary";

const syncLabel = (visit: Visit) =>
  visit.calendarSyncStatus === "synced"
    ? "Google Calendar - Synced"
    : "Google Calendar - Sync pending";

export const VisitsPage = () => {
  const {t} = useInterfaceTranslation();
  const {can} = useWorkspacePermissions();
  const {
    today,
    month,
    setMonth,
    visits,
    canCreate,
    pageError,
    notice,
    dismissNotice,
    dialog,
    options,
    dialogError,
    busy,
    selectedVisit,
    selectVisit,
    openDialog,
    closeDialog,
    save,
  } = useVisitsPage();
  return (
    <Stack spacing={2}>
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="h5">{t("Collection visits")}</Typography>
        <Button
          variant="contained"
          disabled={!canCreate}
          onClick={() => void openDialog({kind: "visit"})}
        >
          {t("Schedule visit")}
        </Button>
      </Stack>
      {pageError && <Alert severity="error">{t(pageError)}</Alert>}
      {notice && (
        <Alert severity="success" onClose={dismissNotice}>
          {t(notice)}
        </Alert>
      )}
      {visits?.length === 0 && (
        <Typography>{t("No visits scheduled.")}</Typography>
      )}
      <VisitsCalendar
        visits={visits}
        today={today}
        month={month}
        setMonth={setMonth}
        selectVisit={selectVisit}
      />
      <Dialog
        open={Boolean(selectedVisit) && !dialog}
        onClose={() => selectVisit()}
        aria-labelledby="visit-details-title"
        maxWidth="sm"
        fullWidth
      >
        {selectedVisit && (
          <>
            <Box
              sx={{
                display: "flex",
                alignItems: "flex-start",
                flexWrap: "wrap",
                gap: 1,
                px: 3,
                py: 2,
              }}
            >
              <DialogTitle
                id="visit-details-title"
                sx={{p: 0, minWidth: 0, overflowWrap: "anywhere"}}
              >
                {selectedVisit.clientName}
              </DialogTitle>
              <Chip
                label={t(syncLabel(selectedVisit))}
                color={
                  selectedVisit.calendarSyncStatus === "synced"
                    ? "success"
                    : "default"
                }
                sx={{ml: "auto", maxWidth: "100%"}}
              />
            </Box>
            <DialogContent>
              <Stack spacing={2}>
                <VisitSummary visit={selectedVisit} />
                {selectedVisit.cancelled && (
                  <Chip label={t("Cancelled")} sx={{alignSelf: "flex-start"}} />
                )}
              </Stack>
            </DialogContent>
            <DialogActions sx={{flexWrap: "wrap"}}>
              <Button
                disabled={
                  selectedVisit.cancelled ||
                  isVisitExpired(selectedVisit) ||
                  !can(BaseRoutes.SAMPLES, "create")
                }
                onClick={() =>
                  void openDialog({kind: "sample", visit: selectedVisit})
                }
              >
                {t("Register sample")}
              </Button>
              <Button
                disabled={
                  selectedVisit.cancelled || !can(BaseRoutes.VISITS, "update")
                }
                onClick={() =>
                  void openDialog({kind: "visit", visit: selectedVisit})
                }
              >
                {t("Reschedule")}
              </Button>
              <Button
                color="error"
                disabled={
                  selectedVisit.cancelled || !can(BaseRoutes.VISITS, "delete")
                }
                onClick={() =>
                  void openDialog({kind: "cancel", visit: selectedVisit})
                }
              >
                {t("Cancel visit")}
              </Button>
              <Button onClick={() => selectVisit()}>{t("Close")}</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
      <VisitActionDialog
        dialog={dialog}
        options={options}
        dialogError={dialogError}
        busy={busy}
        closeDialog={closeDialog}
        save={save}
      />
    </Stack>
  );
};
