const zone = "America/Bogota";
const localDateTime = new Intl.DateTimeFormat("sv-SE", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: zone,
});
export const displayDateTime = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: zone,
});
export const inputDateTime = (value: string) =>
  localDateTime.format(new Date(value)).replace(" ", "T");
export const weekDays = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
export const monthLabel = new Intl.DateTimeFormat("es-CO", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
export const dayLabel = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "full",
  timeZone: "UTC",
});
export const visitTime = new Intl.DateTimeFormat("es-CO", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: zone,
});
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
