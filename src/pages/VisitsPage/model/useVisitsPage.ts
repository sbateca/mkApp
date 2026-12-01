import {useEffect, useRef, useState} from "react";
import {createSearchParams, useSearchParams} from "react-router-dom";
import {createSampleFromVisit} from "../../../entities/sample";
import {getSampleTypesService} from "../../../entities/sampleType";
import {
  cancelVisit,
  createVisit,
  getVisitActions,
  getVisitOptions,
  getVisits,
  isVisitExpired,
  Option,
  updateVisit,
  Visit,
} from "../../../entities/visit";
import {calendarDays, dayKey, monthStart} from "../lib/calendar";

export type DialogMode =
  | {kind: "visit"; visit?: Visit}
  | {kind: "sample" | "cancel"; visit: Visit};

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Could not complete the operation.";

const SYNC_REFRESH_INTERVAL_MS = 5000;
const SYNC_REFRESH_ATTEMPTS = 15;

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
  const [expiryCheck, setExpiryCheck] = useState(0);
  const saveVersion = useRef(0);

  useEffect(() => {
    let active = true;
    const version = saveVersion.current;
    const load = async () => {
      try {
        const data = await getVisits();
        if (active && version === saveVersion.current) {
          setVisits(data);
          setPageError("");
        }
      } catch (error) {
        if (active) setPageError(errorMessage(error));
      }
    };
    void load();
    getVisitActions()
      .then((data) => {
        if (active) setCanCreate(data.create.allowed);
      })
      .catch((error: unknown) => {
        if (active) setPageError(errorMessage(error));
      });
    return () => {
      active = false;
    };
  }, []);

  const visibleDays = calendarDays(month);
  const firstVisibleDay = visibleDays[0].toISOString().slice(0, 10);
  const lastVisibleDay = visibleDays[visibleDays.length - 1]
    .toISOString()
    .slice(0, 10);
  const hasVisiblePendingVisit = visits?.some((visit) => {
    if (visit.calendarSyncStatus !== "pending") return false;
    const day = dayKey(visit.startsAt);
    return day >= firstVisibleDay && day <= lastVisibleDay;
  });

  useEffect(() => {
    if (busy || !hasVisiblePendingVisit) return;

    let active = true;
    let attempts = 0;
    const version = saveVersion.current;
    const refresh = async () => {
      attempts += 1;
      try {
        const data = await getVisits();
        if (active && version === saveVersion.current) {
          setVisits(data);
          setPageError("");
        }
      } catch (error) {
        if (active) setPageError(errorMessage(error));
      }
      if (active && attempts < SYNC_REFRESH_ATTEMPTS) {
        timer = setTimeout(refresh, SYNC_REFRESH_INTERVAL_MS);
      }
    };
    let timer = setTimeout(refresh, SYNC_REFRESH_INTERVAL_MS);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [busy, firstVisibleDay, lastVisibleDay, hasVisiblePendingVisit]);

  const selectedVisit = visits?.find(({id}) => id === query.get("visit"));
  const selectedStart = selectedVisit?.startsAt;
  const activeVisitEnd =
    dialog?.kind === "sample" ? dialog.visit.endsAt : selectedVisit?.endsAt;

  useEffect(() => {
    if (!activeVisitEnd) return;
    const remaining = Date.parse(activeVisitEnd) - Date.now();
    if (!(remaining > 0)) return;
    const timer = setTimeout(
      () => setExpiryCheck((check) => check + 1),
      Math.min(remaining, 2 ** 31 - 1),
    );
    return () => clearTimeout(timer);
  }, [activeVisitEnd, expiryCheck]);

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
    if (mode.kind === "sample" && isVisitExpired(mode.visit)) return;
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
        if (isVisitExpired(dialog.visit)) {
          setDialogError("Samples cannot be registered after the visit ends.");
          return;
        }
        await createSampleFromVisit(
          fields,
          dialog.visit.id,
          dialog.visit.clientId,
        );
        setNotice("Sample registered and linked to the visit.");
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
        saveVersion.current += 1;
        setVisits((current) =>
          [
            ...(current ?? []).filter(({id}) => id !== updated.id),
            updated,
          ].sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt)),
        );
        setMonth(monthStart(dayKey(updated.startsAt)));
        setNotice(
          dialog.kind === "cancel" ? "Visit cancelled." : "Visit saved.",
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
