import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import ResetPasswordPage from "./page";
import '@testing-library/jest-dom';

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
}));

jest.mock("next/image", () => ({
  __esModule: true,
  default: (props: any) => {
    const React = require("react");
    return React.createElement("img", { ...props, alt: props.alt || "mocked" });
  },
}));

let mockHookReturn: any = {
  loading: false,
  error: null,
  success: false,
  resetPassword: jest.fn(),
};

jest.mock("../../hooks/useFetchResetPassword", () => ({
  useResetPassword: () => mockHookReturn,
}));

function fillPasswords(password: string, confirmPassword: string) {
  fireEvent.change(screen.getByLabelText(/new password/i), { target: { value: password } });
  fireEvent.change(screen.getByLabelText(/confirm password/i), { target: { value: confirmPassword } });
}

describe("ResetPasswordPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockHookReturn = {
      loading: false,
      error: null,
      success: false,
      resetPassword: jest.fn(),
    };
  });

  it("renders the reset password form", () => {
    render(<ResetPasswordPage />);
    expect(screen.getByText("Reset Password")).toBeInTheDocument();
    expect(screen.getByLabelText(/new password/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/confirm password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /continue/i })).toBeInTheDocument();
  });

  it("shows error if passwords do not match on input", () => {
    render(<ResetPasswordPage />);
    fillPasswords("password1", "password2");
    expect(screen.getByText(/passwords do not match/i)).toBeInTheDocument();
  });

  it("shows error if passwords do not match on submit", async () => {
    render(<ResetPasswordPage />);
    fillPasswords("password1", "password2");
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    expect(await screen.findByText(/passwords do not match/i)).toBeInTheDocument();
    expect(mockHookReturn.resetPassword).not.toHaveBeenCalled();
  });

  it("calls resetPassword with correct values when passwords match", async () => {
    render(<ResetPasswordPage />);
    fillPasswords("correctpass", "correctpass");
    fireEvent.click(screen.getByRole("button", { name: /continue/i }));
    await waitFor(() =>
      expect(mockHookReturn.resetPassword).toHaveBeenCalledWith("correctpass", "correctpass")
    );
  });

  it("shows loading indicator when loading", () => {
    mockHookReturn = {
      ...mockHookReturn,
      loading: true,
    };
    render(<ResetPasswordPage />);
    expect(screen.getByRole("button", { name: /changing/i })).toBeDisabled();
  });

  it("shows error from hook", () => {
    mockHookReturn = {
      ...mockHookReturn,
      error: "Something went wrong",
    };
    render(<ResetPasswordPage />);
    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
  });

  it("shows success message on success", () => {
    mockHookReturn = {
      ...mockHookReturn,
      success: true,
    };
    render(<ResetPasswordPage />);
    expect(screen.getByText(/password reset successful/i)).toBeInTheDocument();
  });

  it("redirects to /404 on success", async () => {
    const mockPush = jest.fn();
    jest.spyOn(require("next/navigation"), "useRouter").mockReturnValue({ push: mockPush });
    mockHookReturn = {
      ...mockHookReturn,
      success: true,
    };
    render(<ResetPasswordPage />);
    await waitFor(() =>
      expect(mockPush).toHaveBeenCalledWith("/404")
    );
  });
});