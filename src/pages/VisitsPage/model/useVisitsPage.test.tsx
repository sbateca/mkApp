import {act, renderHook} from "@testing-library/react";
import {ReactNode} from "react";
import {MemoryRouter} from "react-router-dom";
import {getVisitActions, getVisits} from "../../../entities/visit";
import {useVisitsPage} from "./useVisitsPage";

jest.mock("../../../entities/visit", () => ({
  getVisits: jest.fn(),
  getVisitActions: jest.fn(),
}));

const wrapper = ({children}: {children: ReactNode}) => (
  <MemoryRouter>{children}</MemoryRouter>
);
const visit = {startsAt: "2030-05-15T15:00:00Z", calendarSyncStatus: "pending"};

beforeEach(() => {
  jest.useFakeTimers().setSystemTime(new Date("2030-05-15T15:00:00Z"));
  (getVisitActions as jest.Mock).mockResolvedValue({create: {allowed: true}});
  (getVisits as jest.Mock).mockReset();
});

afterEach(() => jest.useRealTimers());

it("loads once when the calendar has no visible pending visits", async () => {
  (getVisits as jest.Mock).mockResolvedValue([
    {...visit, startsAt: "2030-06-15T15:00:00Z"},
  ]);
  await act(async () => {
    renderHook(useVisitsPage, {wrapper});
  });
  await act(async () => {
    jest.advanceTimersByTime(90000);
  });
  expect(getVisits).toHaveBeenCalledTimes(1);
});

it("stops refreshing after a visible visit syncs", async () => {
  (getVisits as jest.Mock)
    .mockResolvedValueOnce([visit])
    .mockResolvedValue([{...visit, calendarSyncStatus: "synced"}]);
  await act(async () => {
    renderHook(useVisitsPage, {wrapper});
  });
  await act(async () => {
    jest.advanceTimersByTime(5000);
  });
  await act(async () => {
    jest.advanceTimersByTime(90000);
  });
  expect(getVisits).toHaveBeenCalledTimes(2);
});

it("limits refresh attempts while a visit stays pending", async () => {
  (getVisits as jest.Mock).mockResolvedValue([visit]);
  await act(async () => {
    renderHook(useVisitsPage, {wrapper});
  });
  for (let attempt = 0; attempt < 17; attempt += 1) {
    await act(async () => {
      jest.advanceTimersByTime(5000);
    });
  }
  expect(getVisits).toHaveBeenCalledTimes(16);
});
