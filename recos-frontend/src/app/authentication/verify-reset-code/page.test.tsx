import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import VerifyResetCodePage from "./page";
import '@testing-library/jest-dom';

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
  useSearchParams: () => ({
    get: (key: string) => (key === "email" ? "user@example.com" : null),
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
  verified: false,
  verifyResetCode: jest.fn(),
};

jest.mock("@/app/hooks/useFetchVerifyResetCode", () => ({
  useFetchVerifyResetCode: () => mockHookReturn,
}));

function fillCodeInputs(values: string[]) {
  values.forEach((value, idx) => {
    const input = screen.getAllByRole("textbox")[idx];
    fireEvent.change(input, { target: { value } });
  });
}

describe("VerifyResetCodePage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockHookReturn = {
      loading: false,
      error: null,
      verified: false,
      verifyResetCode: jest.fn(),
    };
  });

  it("renders the verification page and inputs", () => {
    render(<VerifyResetCodePage />);
    expect(screen.getByText("Email Verification")).toBeInTheDocument();
    expect(screen.getByText("user@example.com")).toBeInTheDocument();
    expect(screen.getAllByRole("textbox")).toHaveLength(4);
  });

  it("shows input error if not all digits are entered and form is submitted", async () => {
    render(<VerifyResetCodePage />);
    fillCodeInputs(["1", "2", "3", ""]);
    fireEvent.click(screen.getByRole("button", { name: /verify/i }));
    expect(await screen.findByText("Please enter the 4-digit code.")).toBeInTheDocument();
    expect(mockHookReturn.verifyResetCode).not.toHaveBeenCalled();
  });

  it("calls verifyResetCode with correct email and code when form is submitted", async () => {
    render(<VerifyResetCodePage />);
    fillCodeInputs(["1", "2", "3", "4"]);
    fireEvent.click(screen.getByRole("button", { name: /verify/i }));
    await waitFor(() =>
      expect(mockHookReturn.verifyResetCode).toHaveBeenCalledWith("user@example.com", "1234")
    );
  });

  it("shows loading indicator when loading", () => {
    mockHookReturn = {
      ...mockHookReturn,
      loading: true,
    };
    render(<VerifyResetCodePage />);
    expect(screen.getByRole("button", { name: /verifying/i })).toBeDisabled();
  });

  it("shows error from hook", () => {
    mockHookReturn = {
      ...mockHookReturn,
      error: "Invalid code",
    };
    render(<VerifyResetCodePage />);
    expect(screen.getByText("Invalid code")).toBeInTheDocument();
  });

  it("redirects to reset-password page on verified", async () => {
    const mockPush = jest.fn();
    jest.spyOn(require("next/navigation"), "useRouter").mockReturnValue({ push: mockPush });
    mockHookReturn = {
      ...mockHookReturn,
      verified: true,
    };
    render(<VerifyResetCodePage />);
    await waitFor(() =>
      expect(mockPush).toHaveBeenCalledWith("/authentication/reset-password?email=user%40example.com")
    );
  });
});