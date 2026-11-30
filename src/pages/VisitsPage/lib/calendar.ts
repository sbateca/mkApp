const zone = "America/Bogota";
const localDateTime = new Intl.DateTimeFormat("sv-SE", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: zone,
});
export const inputDateTime = (value: string) =>
  localDateTime.format(new Date(value)).replace(" ", "T");
const createVisitDateFormats = (locale: string) => ({
  displayDateTime: new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: zone,
  }),
  monthLabel: new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }),
  dayLabel: new Intl.DateTimeFormat(locale, {
    dateStyle: "full",
    timeZone: "UTC",
  }),
  weekday: new Intl.DateTimeFormat(locale, {
    weekday: "short",
    timeZone: "UTC",
  }),
  visitTime: new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: zone,
  }),
});

export const visitDateFormats = {
  es: createVisitDateFormats("es-CO"),
  en: createVisitDateFormats("en-US"),
};

export const dayKey = (value: string) => inputDateTime(value).slice(0, 10);
export const monthStart = (day: string) =>
  new Date(`${day.slice(0, 7)}-01T00:00:00Z`);
export const calendarMonth = (month: Date, offset: number) =>
  new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + offset, 1));

export const calendarDays = (month: Date) => {
  const firstWeekday = (month.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(
    calendarMonth(month, 1).getTime() - 86400000,
  ).getUTCDate();
  return Array.from(
    {length: Math.ceil((firstWeekday + daysInMonth) / 7) * 7},
    (_, index) =>
      new Date(
        Date.UTC(
          month.getUTCFullYear(),
          month.getUTCMonth(),
          1 - firstWeekday + index,
        ),
      ),
  );
};
