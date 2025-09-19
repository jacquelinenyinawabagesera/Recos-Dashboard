import { renderHook, act, waitFor } from "@testing-library/react";
import { useForgotPasswordRequest } from "./useFetchForgotPassword";
import { fetchForgotPassword } from "../utils/fetchForgotPassword";

jest.mock("../utils/fetchForgotPassword");

describe("useForgotPasswordRequest", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("sets loading and calls fetchForgotPassword with email", async () => {
    (fetchForgotPassword as jest.Mock).mockResolvedValueOnce({ detail: "Code sent to email" });

    const { result } = renderHook(() => useForgotPasswordRequest());
    act(() => {
      result.current.requestCode("user@example.com");
    });

    expect(result.current.loading).toBe(true);

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(fetchForgotPassword).toHaveBeenCalledWith("user@example.com");
    expect(result.current.error).toBe(null);
    expect(result.current.success).toBe(true);
  });

  it("sets error if response does not include code sent", async () => {
    (fetchForgotPassword as jest.Mock).mockResolvedValueOnce({ detail: "Something went wrong" });

    const { result } = renderHook(() => useForgotPasswordRequest());
    act(() => {
      result.current.requestCode("bad@example.com");
    });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.success).toBe(false);
    expect(result.current.error).toBe("Something went wrong");
  });

  it("sets error if fetchForgotPassword throws", async () => {
    (fetchForgotPassword as jest.Mock).mockRejectedValueOnce(new Error("Network error"));

    const { result } = renderHook(() => useForgotPasswordRequest());
    act(() => {
      result.current.requestCode("fail@example.com");
    });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.success).toBe(false);
    expect(result.current.error).toBe("Network error");
  });

  it("sets generic error if fetchForgotPassword throws without message", async () => {
    (fetchForgotPassword as jest.Mock).mockRejectedValueOnce({});

    const { result } = renderHook(() => useForgotPasswordRequest());
    act(() => {
      result.current.requestCode("fail@example.com");
    });

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.success).toBe(false);
    expect(result.current.error).toBe("Failed to send code. Please try again.");
  });
});