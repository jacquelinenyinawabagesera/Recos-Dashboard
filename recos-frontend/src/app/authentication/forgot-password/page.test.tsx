import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import ForgotPasswordPage from "./page";
import '@testing-library/jest-dom';

const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

jest.mock("next/image", () => ({
  __esModule: true,
  default: (props: Record<string, unknown>) => {
    return <img {...props} alt={(props as { alt?: string }).alt || "mocked"} />;
  },
}));

type MockHookReturn = {
  loading: boolean;
  error: string | null;
  success: boolean;
  requestCode: (email: string) => void;
};

let mockHookReturn: MockHookReturn = {
  loading: false,
  error: null,
  success: false,
  requestCode: jest.fn(),
};

jest.mock("@/app/hooks/useFetchForgotPassword", () => ({
  useForgotPasswordRequest: () => mockHookReturn,
}));

describe("ForgotPasswordPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockHookReturn = {
      loading: false,
      error: null,
      success: false,
      requestCode: jest.fn(),
    };
  });

  it("renders the forgot password form", () => {
    render(<ForgotPasswordPage />);
    expect(screen.getByText("Forgot Password")).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /recover password/i })).toBeInTheDocument();
  });

  it("allows typing and submitting the email", async () => {
    render(<ForgotPasswordPage />);
    const emailInput = screen.getByLabelText(/email/i);
    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: /recover password/i }));
    await waitFor(() =>
      expect(mockHookReturn.requestCode).toHaveBeenCalledWith("test@example.com")
    );
  });

  it("shows loading indicator when loading", () => {
    mockHookReturn = {
      ...mockHookReturn,
      loading: true,
    };
    render(<ForgotPasswordPage />);
    expect(screen.getByRole("button", { name: /sending/i })).toBeDisabled();
  });

  it("shows error from hook", () => {
    mockHookReturn = {
      ...mockHookReturn,
      error: "Invalid email",
    };
    render(<ForgotPasswordPage />);
    expect(screen.getByText("Invalid email")).toBeInTheDocument();
  });

  it("redirects to verify-reset-code on success", async () => {
    mockHookReturn = {
      ...mockHookReturn,
      success: true,
    };
    render(<ForgotPasswordPage />);
    const emailInput = screen.getByLabelText(/email/i);
    fireEvent.change(emailInput, { target: { value: "user@reset.com" } });
    await waitFor(() =>
      expect(mockPush).toHaveBeenCalledWith("/authentication/verify-reset-code?email=user%40reset.com")
    );
  });

  it("shows text with escaped apostrophe", () => {
    render(<ForgotPasswordPage />);
    expect(screen.getByText(/we'll send a verification code/i)).toBeInTheDocument();
  });
});