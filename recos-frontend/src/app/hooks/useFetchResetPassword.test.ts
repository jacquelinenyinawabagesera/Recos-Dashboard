import { renderHook, act, waitFor } from "@testing-library/react";
import { useResetPassword } from "./useFetchResetPassword";
import { fetchResetPassword } from "../utils/fetchResetPassword";

jest.mock("../utils/fetchResetPassword");

describe("useResetPassword", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("sets success to true if response.detail contains 'successful'", async () => {
    (fetchResetPassword as jest.Mock).mockResolvedValueOnce({
      detail: "Password reset successful"
    });

    const { result } = renderHook(() => useResetPassword());
    act(() => {
      result.current.resetPassword("newpass", "newpass");
    });

    await waitFor(() => expect(result.current.success).toBe(true));
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBe(null);
  });

  it("sets error if response.detail does not contain 'successful'", async () => {
    (fetchResetPassword as jest.Mock).mockResolvedValueOnce({
      detail: "Reset failed"
    });

    const { result } = renderHook(() => useResetPassword());
    act(() => {
      result.current.resetPassword("badpass", "badpass");
    });

    await waitFor(() => expect(result.current.error).toBe("Reset failed"));
    expect(result.current.success).toBe(false);
    expect(result.current.loading).toBe(false);
  });

  it("sets error to 'Reset failed' if response.detail is missing", async () => {
    (fetchResetPassword as jest.Mock).mockResolvedValueOnce({});

    const { result } = renderHook(() => useResetPassword());
    act(() => {
      result.current.resetPassword("badpass", "badpass");
    });

    await waitFor(() => expect(result.current.error).toBe("Reset failed"));
    expect(result.current.success).toBe(false);
    expect(result.current.loading).toBe(false);
  });

  it("sets error to 'Failed to reset password. Please try again.' if fetch throws", async () => {
    (fetchResetPassword as jest.Mock).mockRejectedValueOnce(new Error("Network error"));

    const { result } = renderHook(() => useResetPassword());
    act(() => {
      result.current.resetPassword("fail", "fail");
    });

    await waitFor(() => expect(result.current.error).toBe("Failed to reset password. Please try again."));
    expect(result.current.success).toBe(false);
    expect(result.current.loading).toBe(false);
  });

  it("sets loading to true while waiting", async () => {
    let resolveFn: (value: { detail: string }) => void;
    (fetchResetPassword as jest.Mock).mockImplementationOnce(
      () =>
        new Promise(resolve => {
          resolveFn = resolve;
        })
    );

    const { result } = renderHook(() => useResetPassword());
    act(() => {
      result.current.resetPassword("waiting", "waiting");
    });

    expect(result.current.loading).toBe(true);

    act(() => {
      resolveFn!({ detail: "Password reset successful" });
    });

    await waitFor(() => expect(result.current.loading).toBe(false));
  });
});