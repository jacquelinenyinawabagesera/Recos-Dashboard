import { renderHook, act, waitFor } from "@testing-library/react";
import { useFetchVerifyResetCode } from "./useFetchVerifyResetCode";
import { fetchVerifyResetCode } from "../utils/fetchVerifyResetCode";

jest.mock("../utils/fetchVerifyResetCode");

describe("useFetchVerifyCode", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("sets verified to true if response.detail contains 'verified'", async () => {
    (fetchVerifyResetCode as jest.Mock).mockResolvedValueOnce({
      detail: "Code verified successfully"
    });

    const { result } = renderHook(() => useFetchVerifyResetCode());
    act(() => {
      result.current.verifyResetCode("user@example.com", "123456");
    });

    await waitFor(() => expect(result.current.verified).toBe(true));
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBe(null);
  });

  it("sets error if response.detail does not contain 'verified'", async () => {
    (fetchVerifyResetCode as jest.Mock).mockResolvedValueOnce({
      detail: "Invalid code"
    });

    const { result } = renderHook(() => useFetchVerifyResetCode());
    act(() => {
      result.current.verifyResetCode("user@example.com", "badcode");
    });

    await waitFor(() => expect(result.current.error).toBe("Invalid code"));
    expect(result.current.verified).toBe(false);
    expect(result.current.loading).toBe(false);
  });

  it("sets error to 'Invalid code' if response.detail is missing", async () => {
    (fetchVerifyResetCode as jest.Mock).mockResolvedValueOnce({});

    const { result } = renderHook(() => useFetchVerifyResetCode());
    act(() => {
      result.current.verifyResetCode("user@example.com", "badcode");
    });

    await waitFor(() => expect(result.current.error).toBe("Invalid code"));
    expect(result.current.verified).toBe(false);
    expect(result.current.loading).toBe(false);
  });

  it("sets error to 'Failed to verify code.' if fetch throws", async () => {
    (fetchVerifyResetCode as jest.Mock).mockRejectedValueOnce(new Error("Network error"));

    const { result } = renderHook(() => useFetchVerifyResetCode());
    act(() => {
      result.current.verifyResetCode("user@example.com", "error");
    });

    await waitFor(() => expect(result.current.error).toBe("Failed to verify code."));
    expect(result.current.verified).toBe(false);
    expect(result.current.loading).toBe(false);
  });

  it("sets loading true while waiting", async () => {
    let resolveFn: (value: { detail: string }) => void;
    (fetchVerifyResetCode as jest.Mock).mockImplementationOnce(
      () =>
        new Promise(resolve => {
          resolveFn = resolve;
        })
    );

    const { result } = renderHook(() => useFetchVerifyResetCode());
    act(() => {
      result.current.verifyResetCode("user@example.com", "waiting");
    });

    expect(result.current.loading).toBe(true);

    act(() => {
      resolveFn!({ detail: "Code verified" });
    });

    await waitFor(() => expect(result.current.loading).toBe(false));
  });
});