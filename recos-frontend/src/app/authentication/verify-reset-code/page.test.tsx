import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import VerifyResetCodePage from "./page";
import "@testing-library/jest-dom";

const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

type ImageProps = {
  src: string;
  alt?: string;
  width?: number;
  height?: number;
  className?: string;
};
jest.mock("next/image", () => ({
  __esModule: true,
  default: (props: ImageProps) => {
    return <img {...props} alt={props.alt || "mocked"} />;
  },
}));

type MockHookReturn = {
  loading: boolean;
  error: string | null;
  verified: boolean;
  verifyResetCode: jest.Mock<Promise<void>, [string, string]>;
};
let mockHookReturn: MockHookReturn = {
  loading: false,
  error: null,
  verified: false,
  verifyResetCode: jest.fn(),
};
jest.mock("@/app/hooks/useFetchVerifyResetCode", () => ({
  useFetchVerifyResetCode: () => mockHookReturn,
}));

function setSearchParam(email: string) {
  Object.defineProperty(window, "location", {
    value: {
      search: `?email=${encodeURIComponent(email)}`,
    },
    writable: true,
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
    setSearchParam("test@example.com");
  });

  test("calls verifyResetCode with correct code and email", async () => {
    render(<VerifyResetCodePage />);
    await screen.findByText("test@example.com");

    const inputs = screen.getAllByRole("textbox");
    fireEvent.change(inputs[0], { target: { value: "1" } });
    fireEvent.change(inputs[1], { target: { value: "2" } });
    fireEvent.change(inputs[2], { target: { value: "3" } });
    fireEvent.change(inputs[3], { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: /verify/i }));

    await waitFor(() => {
      expect(mockHookReturn.verifyResetCode).toHaveBeenCalledWith("test@example.com", "1234");
    });
  });

  test("navigates to reset-password page if verified", async () => {
    mockHookReturn.verified = true;
    render(<VerifyResetCodePage />);
    await screen.findByText("test@example.com");
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith(
        "/authentication/reset-password?email=test%40example.com"
      );
    });
  });

  test("renders Email Verification heading", () => {
    render(<VerifyResetCodePage />);
    expect(screen.getByText("Email Verification")).toBeInTheDocument();
  });

  test("displays the email from the query param", async () => {
    render(<VerifyResetCodePage />);
    expect(await screen.findByText("test@example.com")).toBeInTheDocument();
  });

  test("renders 4 input boxes for code digits", () => {
    render(<VerifyResetCodePage />);
    expect(screen.getAllByRole("textbox")).toHaveLength(4);
  });

  test("renders Verify button", () => {
    render(<VerifyResetCodePage />);
    expect(screen.getByRole("button", { name: /verify/i })).toBeInTheDocument();
  });

  test("shows input error message if code is less than 4 digits", async () => {
    render(<VerifyResetCodePage />);
    const inputs = screen.getAllByRole("textbox");
    fireEvent.change(inputs[0], { target: { value: "1" } });
    fireEvent.change(inputs[1], { target: { value: "" } });
    fireEvent.change(inputs[2], { target: { value: "" } });
    fireEvent.change(inputs[3], { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: /verify/i }));
    expect(await screen.findByText("Please enter the 4-digit code.")).toBeInTheDocument();
  });

  test("displays error message if error is returned", async () => {
    mockHookReturn.error = "Failed to verify code.";
    render(<VerifyResetCodePage />);
    expect(await screen.findByText("Failed to verify code.")).toBeInTheDocument();
  });
});