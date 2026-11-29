import {fireEvent, render, screen, waitFor} from "@testing-library/react";

import {SignInForm} from "./SignInForm";
import {LoginRequest} from "../../../../entities/auth";
import {SnackBarSeverity} from "../../../../utils/enums";

let mockSiteKey: string | undefined;

jest.mock("../../../../config/EnvManager", () => ({
  __esModule: true,
  default: {
    get TURNSTILE_SITE_KEY() {
      return mockSiteKey;
    },
  },
}));

jest.mock("./TurnstileWidget", () => ({
  TurnstileWidget: ({onToken}: {onToken: (token: string) => void}) => (
    <>
      <button type="button" onClick={() => onToken("example-token")}>
        Verify
      </button>
      <button type="button" onClick={() => onToken("")}>
        Expire token
      </button>
    </>
  ),
}));

const mockHandleSignIn = jest.fn();
const mockShowSnackBarMessage = jest.fn();

let mockUseSignInState = {
  handleSignIn: mockHandleSignIn,
  isLoading: false,
  errorMessage: null as string | null,
};

jest.mock("../model/useSignIn", () => ({
  useSignIn: () => mockUseSignInState,
}));

jest.mock("../../../snackbar/model/store", () => ({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  useSnackBarStore: (selector: any) =>
    selector({
      showSnackBarMessage: mockShowSnackBarMessage,
    }),
}));

const mockSignInRequest: LoginRequest = {
  username: "mockusername",
  password: "mockPassword",
};

const renderSignInForm = () => {
  render(<SignInForm />);

  return {
    usernameInput: screen.getByLabelText(/username/i),
    passwordInput: screen.getByLabelText(/password/i),
    submitButton: screen.getByRole("button", {name: /sign in/i}),
  };
};

describe("Sign In form", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSiteKey = undefined;

    mockUseSignInState = {
      handleSignIn: mockHandleSignIn,
      isLoading: false,
      errorMessage: null,
    };
  });

  it("should submit successfully", async () => {
    const {usernameInput, passwordInput, submitButton} = renderSignInForm();

    fireEvent.change(usernameInput, {
      target: {value: mockSignInRequest.username},
    });

    fireEvent.change(passwordInput, {
      target: {value: mockSignInRequest.password},
    });

    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockHandleSignIn).toHaveBeenCalledWith(mockSignInRequest);
    });

    expect(mockShowSnackBarMessage).not.toHaveBeenCalled();
  });

  it("requires a fresh Turnstile token and sends it with the credentials", async () => {
    mockSiteKey = "test-site-key";
    const {usernameInput, passwordInput, submitButton} = renderSignInForm();

    fireEvent.change(usernameInput, {
      target: {value: mockSignInRequest.username},
    });
    fireEvent.change(passwordInput, {
      target: {value: mockSignInRequest.password},
    });
    expect(submitButton).toBeDisabled();

    fireEvent.click(screen.getByRole("button", {name: "Verify"}));
    expect(submitButton).toBeEnabled();
    fireEvent.click(screen.getByRole("button", {name: "Expire token"}));
    expect(submitButton).toBeDisabled();

    fireEvent.click(screen.getByRole("button", {name: "Verify"}));
    fireEvent.click(submitButton);

    await waitFor(() => expect(submitButton).toBeDisabled());
    expect(mockHandleSignIn).toHaveBeenCalledWith({
      ...mockSignInRequest,
      turnstileToken: "example-token",
    });
  });

  it("should show error message when credentials are invalid", async () => {
    mockUseSignInState = {
      handleSignIn: mockHandleSignIn,
      isLoading: false,
      errorMessage: "Invalid credentials",
    };

    renderSignInForm();

    await waitFor(() => {
      expect(mockShowSnackBarMessage).toHaveBeenCalledWith(
        "Invalid credentials",
        SnackBarSeverity.ERROR,
      );
    });
  });
});
