import {apiClient} from "../../../shared/api/apliClient";
import {BaseRoutes} from "../../../utils/constants/baseRoutes";
import {Option, Visit} from "../model/types";

const path = BaseRoutes.VISITS;

export const getVisits = async () => (await apiClient.get<Visit[]>(path)).data;

export const getVisitActions = async () =>
  (await apiClient.get<{create: {allowed: boolean}}>(`${path}/actions`)).data;

export const getVisitOptions = async () => {
  const [clients, collectors] = await Promise.all([
    apiClient.get<Option[]>(`${path}/clients`),
    apiClient.get<Option[]>(`${path}/collectors`),
  ]);
  return {clients: clients.data, collectors: collectors.data};
};

type VisitSchedule = {
  startsAt: string;
  endsAt: string;
} & Record<string, string>;

export const createVisit = async (schedule: VisitSchedule) =>
  (await apiClient.post<Visit>(path, schedule)).data;

export const updateVisit = async (id: string, schedule: VisitSchedule) =>
  (await apiClient.put<Visit>(`${path}/${id}`, schedule)).data;

export const cancelVisit = async (id: string) =>
  (await apiClient.delete<Visit>(`${path}/${id}`)).data;
