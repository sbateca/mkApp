import {useInterfaceTranslation} from "../../../shared/i18n/useInterfaceTranslation";
import {ChevronLeft, ChevronRight} from "@mui/icons-material";
import {
  Box,
  Button,
  ButtonBase,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import {isVisitExpired, Visit} from "../../../entities/visit";
import {
  calendarDays,
  calendarMonth,
  dayKey,
  monthStart,
  visitDateFormats,
} from "../lib/calendar";
import {VisitSummary} from "./VisitSummary";

type Props = {
  visits?: Visit[];
  today: string;
  month: Date;
  setMonth: (month: Date) => void;
  selectVisit: (id: string) => void;
};

export const VisitsCalendar = ({
  visits,
  today,
  month,
  setMonth,
  selectVisit,
}: Props) => {
  const {t, language} = useInterfaceTranslation();
  const {dayLabel, monthLabel, visitTime, weekday} = visitDateFormats[language];
  const days = calendarDays(month);
  const now = Date.now();
  const visitsByDay = new Map<string, Visit[]>();
  for (const item of visits ?? []) {
    const key = dayKey(item.startsAt);
    const dailyVisits = visitsByDay.get(key);
    if (dailyVisits) dailyVisits.push(item);
    else visitsByDay.set(key, [item]);
  }

  return (
    <>
      <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
        <Typography
          variant="h6"
          component="h2"
          aria-live="polite"
          sx={{textTransform: "capitalize", mr: "auto"}}
        >
          {monthLabel.format(month)}
        </Typography>
        <Button onClick={() => setMonth(monthStart(today))}>
          {t("Today")}
        </Button>
        <Button
          aria-label={t("Previous month")}
          onClick={() => setMonth(calendarMonth(month, -1))}
          sx={{minWidth: 40}}
        >
          <ChevronLeft />
        </Button>
        <Button
          aria-label={t("Next month")}
          onClick={() => setMonth(calendarMonth(month, 1))}
          sx={{minWidth: 40}}
        >
          <ChevronRight />
        </Button>
      </Stack>
      <Box sx={{overflowX: "auto"}}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
            minWidth: 600,
            borderTop: 1,
            borderLeft: 1,
            borderColor: "divider",
            bgcolor: "background.paper",
          }}
        >
          {days.slice(0, 7).map((date) => (
            <Typography
              key={date.getUTCDay()}
              variant="body2"
              align="center"
              sx={{
                py: 1,
                fontWeight: 600,
                bgcolor: "action.hover",
                borderBottom: 1,
                borderRight: 1,
                borderColor: "divider",
              }}
            >
              {weekday.format(date)}
            </Typography>
          ))}
          {days.map((date) => {
            const key = date.toISOString().slice(0, 10);
            const outsideMonth = date.getUTCMonth() !== month.getUTCMonth();
            return (
              <Box
                component="section"
                aria-label={dayLabel.format(date)}
                key={key}
                sx={{
                  minWidth: 0,
                  minHeight: 108,
                  p: 0.5,
                  borderBottom: 1,
                  borderRight: 1,
                  borderColor: "divider",
                  bgcolor: outsideMonth ? "action.hover" : "background.paper",
                }}
              >
                <Typography
                  variant="caption"
                  component="div"
                  sx={{
                    width: 24,
                    height: 24,
                    display: "grid",
                    placeItems: "center",
                    borderRadius: "50%",
                    bgcolor: key === today ? "primary.main" : undefined,
                    color:
                      key === today ? "primary.contrastText" : "text.secondary",
                  }}
                >
                  {date.getUTCDate()}
                </Typography>
                <Stack spacing={0.5} sx={{maxHeight: 108, overflowY: "auto"}}>
                  {visitsByDay.get(key)?.map((item) => {
                    const ended = isVisitExpired(item, now);
                    return (
                      <Tooltip
                        key={item.id}
                        describeChild
                        arrow
                        placement="top"
                        title={
                          <Stack spacing={0.5}>
                            <Typography variant="subtitle2">
                              {item.clientName}
                            </Typography>
                            <VisitSummary visit={item} />
                            {item.cancelled && (
                              <Typography variant="caption">
                                {t("Cancelled")}
                              </Typography>
                            )}
                          </Stack>
                        }
                      >
                        <ButtonBase
                          onClick={() => selectVisit(item.id)}
                          sx={{
                            display: "block",
                            flexShrink: 0,
                            width: "100%",
                            minWidth: 0,
                            textAlign: "left",
                            px: 0.75,
                            py: 0.5,
                            borderRadius: 1,
                            bgcolor: item.cancelled
                              ? "action.hover"
                              : ended
                                ? "grey.300"
                                : "primary.main",
                            color: item.cancelled
                              ? "text.secondary"
                              : ended
                                ? "text.primary"
                                : "primary.contrastText",
                            "&:hover": {opacity: 0.85},
                            "&.Mui-focusVisible": {
                              outline: "2px solid",
                              outlineColor: "text.primary",
                              outlineOffset: -2,
                            },
                          }}
                        >
                          <Typography
                            noWrap
                            variant="caption"
                            component="div"
                            sx={{fontWeight: 600}}
                          >
                            {visitTime.format(new Date(item.startsAt))} ·{" "}
                            {item.clientName}
                          </Typography>
                        </ButtonBase>
                      </Tooltip>
                    );
                  })}
                </Stack>
              </Box>
            );
          })}
        </Box>
      </Box>
    </>
  );
};
