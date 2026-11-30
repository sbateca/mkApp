import {useEffect, useState} from "react";
import {createSearchParams, useSearchParams} from "react-router-dom";
import {createSampleFromVisit} from "../../../entities/sample";
import {getSampleTypesService} from "../../../entities/sampleType";
import {
  cancelVisit,
  createVisit,
  getVisitActions,
  getVisitOptions,
  getVisits,
  Option,
  updateVisit,
  Visit,
} from "../../../entities/visit";
import {dayKey, monthStart} from "../lib/calendar";

export type DialogMode =
  | {kind: "visit"; visit?: Visit}
  | {kind: "sample" | "cancel"; visit: Visit};

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "No se pudo completar la operación.";

export const useVisitsPage = () => {
  const [query, setQuery] = useSearchParams();
  const today = dayKey(new Date().toISOString());
  const [month, setMonth] = useState(() => monthStart(today));
  const [visits, setVisits] = useState<Visit[]>();
  const [canCreate, setCanCreate] = useState(false);
  const [pageError, setPageError] = useState("");
  const [notice, setNotice] = useState("");
  const [dialog, setDialog] = useState<DialogMode>();
  const [options, setOptions] = useState<{
    clients?: Option[];
    collectors?: Option[];
    sampleTypes?: Option[];
  }>({});
  const [dialogError, setDialogError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    const refresh = async () => {
      try {
        const data = await getVisits();
        if (active) {
          setVisits(data);
          setPageError("");
        }
      } catch (error) {
        if (active) setPageError(errorMessage(error));
      } finally {
        if (active) timer = setTimeout(refresh, 5000);
      }
    };
    void refresh();
    getVisitActions()
      .then((data) => {
        if (active) setCanCreate(data.create.allowed);
      })
      .catch((error: unknown) => {
        if (active) setPageError(errorMessage(error));
      });
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  const selectedVisit = visits?.find(({id}) => id === query.get("visit"));
  const selectedStart = selectedVisit?.startsAt;

  useEffect(() => {
    if (selectedStart) setMonth(monthStart(dayKey(selectedStart)));
  }, [selectedStart]);

  const selectVisit = (id?: string) => {
    const nextQuery = createSearchParams(query);
    if (id) nextQuery.set("visit", id);
    else nextQuery.delete("visit");
    setQuery(nextQuery, {replace: true});
  };

  const openDialog = async (mode: DialogMode) => {
    setDialog(mode);
    setOptions({});
    setDialogError("");
    setBusy(true);
    try {
      if (mode.kind === "visit") {
        setOptions(await getVisitOptions());
      } else if (mode.kind === "sample") {
        setOptions({sampleTypes: await getSampleTypesService()});
      }
    } catch (error) {
      setDialogError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const save = async (form: HTMLFormElement) => {
    if (!dialog || busy) return;
    setBusy(true);
    setDialogError("");
    try {
      const fields: Record<string, string> = Object.create(null);
      new FormData(form).forEach((value, name) => {
        if (typeof value === "string") fields[name] = value;
      });
      if (dialog.kind === "sample") {
        await createSampleFromVisit(
          fields,
          dialog.visit.id,
          dialog.visit.clientId,
        );
        setNotice("Muestra registrada y vinculada a la visita.");
      } else {
        let updated: Visit;
        if (dialog.kind === "cancel") {
          updated = await cancelVisit(dialog.visit.id);
        } else {
          const schedule = {
            ...fields,
            startsAt: `${fields.startsAt}-05:00`,
            endsAt: `${fields.endsAt}-05:00`,
          };
          updated = dialog.visit
            ? await updateVisit(dialog.visit.id, schedule)
            : await createVisit(schedule);
        }
        setVisits((current) =>
          [
            ...(current ?? []).filter(({id}) => id !== updated.id),
            updated,
          ].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt)),
        );
        setMonth(monthStart(dayKey(updated.startsAt)));
        setNotice(
          dialog.kind === "cancel" ? "Visita cancelada." : "Visita guardada.",
        );
      }
      setDialog(undefined);
    } catch (error) {
      setDialogError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const closeDialog = () => {
    if (!busy) setDialog(undefined);
  };

  return {
    today,
    month,
    setMonth,
    visits,
    canCreate,
    pageError,
    notice,
    dismissNotice: () => setNotice(""),
    dialog,
    options,
    dialogError,
    busy,
    selectedVisit,
    selectVisit,
    openDialog,
    closeDialog,
    save,
  };
};
