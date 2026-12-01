import {fireEvent, render, screen, within} from "@testing-library/react";
import {I18nextProvider} from "react-i18next";
import {MemoryRouter} from "react-router-dom";
import {apiClient} from "../../../shared/api/apliClient";
import {createTranslations} from "../../../shared/i18n/language";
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

it.each([
  {
    language: "es",
    sync: "Google Calendar - sincronizado",
    register: "Registrar muestra",
    close: "Cerrar",
    month: "abril de 2030",
    cancel: "Cancelar visita",
    confirm:
      "Se cancelará la visita de Cliente de prueba y se retirará del calendario compartido.",
  },
  {
    language: "en",
    sync: "Google Calendar - Synced",
    register: "Register sample",
    close: "Close",
    month: "April 2030",
    cancel: "Cancel visit",
    confirm:
      "The visit for Cliente de prueba will be cancelled and removed from the shared calendar.",
  },
] as const)(
  "shows the linked visit in its Bogotá month in $language",
  async ({language, sync, register, close, month, cancel, confirm}) => {
    render(
      <I18nextProvider i18n={createTranslations(language)}>
        <MemoryRouter initialEntries={["/visits?visit=visit-1"]}>
          <VisitsPage />
        </MemoryRouter>
      </I18nextProvider>,
    );

    const details = await screen.findByRole("dialog", {name: visit.clientName});
    expect(within(details).getByText(sync)).toBeInTheDocument();
    expect(within(details).getByRole("button", {name: register})).toBeEnabled();
    fireEvent.click(within(details).getByRole("button", {name: close}));

    expect(
      await screen.findByRole("heading", {name: month}),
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

    fireEvent.click(screen.getByRole("button", {name: cancel}));
    expect(await screen.findByText(confirm)).toBeInTheDocument();
  },
);

it("blocks sample registration for an expired visit", async () => {
  (apiClient.get as jest.Mock).mockImplementation((path: string) =>
    Promise.resolve({
      data: path.endsWith("/actions")
        ? {create: {allowed: true}}
        : [
            {
              ...visit,
              startsAt: "2025-05-01T02:00:00Z",
              endsAt: "2025-05-01T03:00:00Z",
            },
          ],
    }),
  );

  render(
    <I18nextProvider i18n={createTranslations("es")}>
      <MemoryRouter initialEntries={["/visits?visit=visit-1"]}>
        <VisitsPage />
      </MemoryRouter>
    </I18nextProvider>,
  );

  const details = await screen.findByRole("dialog", {name: visit.clientName});
  expect(
    within(details).getByRole("button", {name: "Registrar muestra"}),
  ).toBeDisabled();
});
