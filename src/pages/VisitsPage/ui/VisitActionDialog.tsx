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
import {Option} from "../../../entities/visit";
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
  const visit = dialog?.visit;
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
            {dialog.kind === "sample"
              ? "Registrar muestra"
              : dialog.kind === "cancel"
                ? "Cancelar visita"
                : visit
                  ? "Reprogramar visita"
                  : "Programar visita"}
          </DialogTitle>
          <DialogContent>
            <Stack spacing={2} sx={{pt: 1}}>
              {dialogError && <Alert severity="error">{dialogError}</Alert>}
              {dialog.kind === "visit" &&
                options.clients &&
                options.collectors && (
                  <>
                    <TextField
                      select
                      required
                      name="clientId"
                      label="Cliente"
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
                      label="Recolector"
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
                      label="Lugar de recolección"
                      defaultValue={visit?.location}
                      inputProps={{maxLength: 250}}
                    />
                    <TextField
                      required
                      name="startsAt"
                      label="Inicio (hora de Colombia)"
                      type="datetime-local"
                      defaultValue={visit && inputDateTime(visit.startsAt)}
                      InputLabelProps={{shrink: true}}
                    />
                    <TextField
                      required
                      name="endsAt"
                      label="Fin (hora de Colombia)"
                      type="datetime-local"
                      defaultValue={visit && inputDateTime(visit.endsAt)}
                      InputLabelProps={{shrink: true}}
                    />
                  </>
                )}
              {dialog.kind === "sample" && options.sampleTypes && (
                <>
                  <Typography>Cliente: {dialog.visit.clientName}</Typography>
                  <TextField
                    required
                    name="sampleCode"
                    label="Código de la muestra"
                    inputProps={{maxLength: 50}}
                  />
                  <TextField
                    select
                    required
                    name="sampleTypeId"
                    label="Tipo de muestra"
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
                    label="Fecha de recolección"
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
                    label="Fecha de recepción"
                    type="date"
                    InputLabelProps={{shrink: true}}
                  />
                  <TextField
                    required
                    name="analysisDate"
                    label="Fecha de análisis"
                    type="date"
                    InputLabelProps={{shrink: true}}
                  />
                  <TextField
                    required
                    name="sampleLocation"
                    label="Lugar de recolección"
                    defaultValue={dialog.visit.location}
                    inputProps={{maxLength: 250}}
                  />
                  <TextField
                    required
                    name="responsable"
                    label="Responsable"
                    defaultValue={dialog.visit.collectorName}
                    inputProps={{maxLength: 150}}
                  />
                </>
              )}
              {dialog.kind === "cancel" && (
                <Typography>
                  Se cancelará la visita de {dialog.visit.clientName} y se
                  retirará del calendario compartido.
                </Typography>
              )}
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button disabled={busy} onClick={closeDialog}>
              Cerrar
            </Button>
            <Button
              variant="contained"
              type="submit"
              disabled={
                busy ||
                !(
                  dialog.kind === "cancel" ||
                  options.clients ||
                  options.sampleTypes
                )
              }
            >
              {dialog.kind === "cancel" ? "Confirmar cancelación" : "Guardar"}
            </Button>
          </DialogActions>
        </form>
      )}
    </Dialog>
  );
};
