export type Option = {id: string; name: string};
export type Visit = {
  id: string;
  clientId: string;
  clientName: string;
  collectorId: string;
  collectorName: string;
  location: string;
  startsAt: string;
  endsAt: string;
  cancelled: boolean;
  calendarSyncStatus: "pending" | "synced";
};
