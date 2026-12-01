import {Visit} from "./types";

export const isVisitExpired = (
  visit: Pick<Visit, "endsAt">,
  now = Date.now(),
) => Date.parse(visit.endsAt) <= now;
