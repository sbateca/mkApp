import {useInterfaceTranslation} from "../../../shared/i18n/useInterfaceTranslation";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {isVisitExpired, Option} from "../../../entities/visit";
import {inputDateTime} from "../lib/calendar";
import type {DialogMode} from "../model/useVisitsPage";

type Props = {
  dialog?: DialogMode;
  options: {clients?: Option[]; collectors?: Option[]; sampleTypes?: Option[]};
  dialogError: string;
  busy: boolean;
  closeDialog: () => void;
  save: (form: HTMLFormElement) => Promise<void>;
};

export const VisitActionDialog = ({
  dialog,
  options,
  dialogError,
  busy,
  closeDialog,
  save,
}: Props) => {
  const {t} = useInterfaceTranslation();
  const visit = dialog?.visit;
  const sampleRegistrationExpired =
    dialog?.kind === "sample" && isVisitExpired(dialog.visit);
  return (
    <Dialog
      open={Boolean(dialog)}
      onClose={closeDialog}
      maxWidth="sm"
      fullWidth
    >
      {dialog && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void save(event.currentTarget);
          }}
        >
          <DialogTitle>
            {t(
              dialog.kind === "sample"
                ? "Register sample"
                : dialog.kind === "cancel"
                  ? "Cancel visit"
                  : visit
                    ? "Reschedule visit"
                    : "Schedule visit",
            )}
          </DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{pt: 1}}>
              {sampleRegistrationExpired ? (
                <Alert severity="error">
                  {t("Samples cannot be registered after the visit ends.")}
                </Alert>
              ) : (
                dialogError && <Alert severity="error">{t(dialogError)}</Alert>
              )}
              {dialog.kind === "visit" &&
                options.clients &&
                options.collectors && (
                  <>
                    <TextField
                      select
                      required
                      name="clientId"
                      label={t("Client")}
                      defaultValue={visit?.clientId ?? ""}
                    >
                      {options.clients.map(({id, name}) => (
                        <MenuItem value={id} key={id}>
                          {name}
                        </MenuItem>
                      ))}
                    </TextField>
                    <TextField
                      select
                      required
                      name="collectorId"
                      label={t("Collector")}
                      defaultValue={visit?.collectorId ?? ""}
                    >
                      {options.collectors.map(({id, name}) => (
                        <MenuItem value={id} key={id}>
                          {name}
                        </MenuItem>
                      ))}
                    </TextField>
                    <TextField
                      required
                      name="location"
                      label={t("Collection location")}
                      defaultValue={visit?.location}
                      inputProps={{maxLength: 250}}
                    />
                    <TextField
                      required
                      name="startsAt"
                      label={t("Start (Colombia time)")}
                      type="datetime-local"
                      defaultValue={visit && inputDateTime(visit.startsAt)}
                      InputLabelProps={{shrink: true}}
                    />
                    <TextField
                      required
                      name="endsAt"
                      label={t("End (Colombia time)")}
                      type="datetime-local"
                      defaultValue={visit && inputDateTime(visit.endsAt)}
                      InputLabelProps={{shrink: true}}
                    />
                  </>
                )}
              {dialog.kind === "sample" && options.sampleTypes && (
                <>
                  <Typography>
                    {t("Client")}: {dialog.visit.clientName}
                  </Typography>
                  <TextField
                    required
                    name="sampleCode"
                    label={t("Sample code")}
                    inputProps={{maxLength: 50}}
                  />
                  <TextField
                    select
                    required
                    name="sampleTypeId"
                    label={t("Sample type")}
                    defaultValue=""
                  >
                    {options.sampleTypes.map(({id, name}) => (
                      <MenuItem value={id} key={id}>
                        {name}
                      </MenuItem>
                    ))}
                  </TextField>
                  <TextField
                    required
                    name="getSampleDate"
                    label={t("Collection date")}
                    type="date"
                    defaultValue={inputDateTime(dialog.visit.startsAt).slice(
                      0,
                      10,
                    )}
                    InputLabelProps={{shrink: true}}
                  />
                  <TextField
                    required
                    name="receptionDate"
                    label={t("Reception date")}
                    type="date"
                    InputLabelProps={{shrink: true}}
                  />
                  <TextField
                    required
                    name="analysisDate"
                    label={t("Analysis date")}
                    type="date"
                    InputLabelProps={{shrink: true}}
                  />
                  <TextField
                    required
                    name="sampleLocation"
                    label={t("Collection location")}
                    defaultValue={dialog.visit.location}
                    inputProps={{maxLength: 250}}
                  />
                  <TextField
                    required
                    name="responsable"
                    label={t("Responsible person")}
                    defaultValue={dialog.visit.collectorName}
                    inputProps={{maxLength: 150}}
                  />
                </>
              )}
              {dialog.kind === "cancel" && (
                <Typography>
                  {t(
                    "The visit for {{clientName}} will be cancelled and removed from the shared calendar.",
                    {clientName: dialog.visit.clientName},
                  )}
                </Typography>
              )}
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button disabled={busy} onClick={closeDialog}>
              {t("Close")}
            </Button>
            <Button
              variant="contained"
              type="submit"
              disabled={
                busy ||
                sampleRegistrationExpired ||
                !(
                  dialog.kind === "cancel" ||
                  options.clients ||
                  options.sampleTypes
                )
              }
            >
              {t(dialog.kind === "cancel" ? "Confirm cancellation" : "Save")}
            </Button>
          </DialogActions>
        </form>
      )}
    </Dialog>
  );
};
