import {fireEvent, render, screen, within} from "@testing-library/react";
import {MemoryRouter} from "react-router-dom";
import {apiClient} from "../../../shared/api/apliClient";
import {VisitsPage} from "./VisitsPage";

jest.mock("../../../shared/api/apliClient", () => ({
  apiClient: {get: jest.fn()},
}));
jest.mock("../../../entities/auth/model/workspacePermissions", () => ({
  useWorkspacePermissions: () => ({can: () => true}),
}));

const visit = {
  id: "visit-1",
  clientId: "client-1",
  clientName: "Cliente de prueba",
  collectorId: "collector-1",
  collectorName: "María",
  location: "Laboratorio norte",
  startsAt: "2030-05-01T02:00:00Z",
  endsAt: "2030-05-01T03:00:00Z",
  cancelled: false,
  calendarSyncStatus: "synced",
};

beforeEach(() => {
  (apiClient.get as jest.Mock).mockImplementation((path: string) =>
    Promise.resolve({
      data: path.endsWith("/actions") ? {create: {allowed: true}} : [visit],
    }),
  );
});

it("opens the linked visit in its Bogotá month and shows a preview and actions", async () => {
  render(
    <MemoryRouter initialEntries={["/visits?visit=visit-1"]}>
      <VisitsPage />
    </MemoryRouter>,
  );

  const details = await screen.findByRole("dialog", {name: visit.clientName});
  expect(
    within(details).getByText("Google Calendar sincronizado"),
  ).toBeInTheDocument();
  expect(
    within(details).getByRole("button", {name: "Registrar muestra"}),
  ).toBeEnabled();
  fireEvent.click(within(details).getByRole("button", {name: "Cerrar"}));

  expect(
    await screen.findByRole("heading", {name: "abril de 2030"}),
  ).toBeInTheDocument();
  const card = await screen.findByRole("button", {name: /Cliente de prueba/});
  fireEvent.mouseOver(card);
  expect(await screen.findByRole("tooltip")).toHaveTextContent(
    "Laboratorio norte",
  );

  fireEvent.click(card);
  expect(
    await screen.findByRole("dialog", {name: visit.clientName}),
  ).toBeInTheDocument();
});
