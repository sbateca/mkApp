import {
  Alert,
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
import {Visit} from "../../../entities/visit";
import {BaseRoutes} from "../../../utils/constants/baseRoutes";
import {useVisitsPage} from "../model/useVisitsPage";
import {VisitActionDialog} from "./VisitActionDialog";
import {VisitsCalendar} from "./VisitsCalendar";
import {VisitSummary} from "./VisitSummary";

const syncLabel = (visit: Visit) =>
  visit.calendarSyncStatus === "synced"
    ? "Google Calendar sincronizado"
    : "Google Calendar pendiente";

export const VisitsPage = () => {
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
        <Typography variant="h5">Visitas de recolección</Typography>
        <Button
          variant="contained"
          disabled={!canCreate}
          onClick={() => void openDialog({kind: "visit"})}
        >
          Programar visita
        </Button>
      </Stack>
      {pageError && <Alert severity="error">{pageError}</Alert>}
      {notice && (
        <Alert severity="success" onClose={dismissNotice}>
          {notice}
        </Alert>
      )}
      {visits?.length === 0 && (
        <Typography>No hay visitas programadas.</Typography>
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
            <DialogTitle id="visit-details-title">
              {selectedVisit.clientName}
            </DialogTitle>
            <DialogContent>
              <Stack spacing={2}>
                <VisitSummary visit={selectedVisit} />
                <Stack direction="row" gap={1} flexWrap="wrap">
                  {selectedVisit.cancelled && <Chip label="Cancelada" />}
                  <Chip label={syncLabel(selectedVisit)} />
                </Stack>
              </Stack>
            </DialogContent>
            <DialogActions sx={{flexWrap: "wrap"}}>
              <Button
                disabled={
                  selectedVisit.cancelled || !can(BaseRoutes.SAMPLES, "create")
                }
                onClick={() =>
                  void openDialog({kind: "sample", visit: selectedVisit})
                }
              >
                Registrar muestra
              </Button>
              <Button
                disabled={
                  selectedVisit.cancelled || !can(BaseRoutes.VISITS, "update")
                }
                onClick={() =>
                  void openDialog({kind: "visit", visit: selectedVisit})
                }
              >
                Reprogramar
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
                Cancelar visita
              </Button>
              <Button onClick={() => selectVisit()}>Cerrar</Button>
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
