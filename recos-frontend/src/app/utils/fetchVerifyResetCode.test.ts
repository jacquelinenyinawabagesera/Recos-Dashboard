import { fetchVerifyResetCode } from "./fetchVerifyResetCode";

global.fetch = jest.fn();

describe("fetchVerifyResetCode", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns result when response is ok", async () => {
    const mockResult = { status: "verified" };
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResult,
    });

    const result = await fetchVerifyResetCode("user@example.com", "123456");
    expect(fetch).toHaveBeenCalledWith("/api/verify-reset-code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "user@example.com", code: "123456" }),
    });
    expect(result).toEqual(mockResult);
  });

  it("throws error with provided error message when response is not ok", async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: "Invalid code" }),
    });

    await expect(fetchVerifyResetCode("user@example.com", "badcode")).rejects.toThrow("Invalid code");
  });

  it("throws generic error when response is not ok and no error message", async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({}),
    });

    await expect(fetchVerifyResetCode("user@example.com", "badcode")).rejects.toThrow("Something went wrong during code verification");
  });

  it("throws error when fetch fails", async () => {
    (fetch as jest.Mock).mockRejectedValueOnce(new Error("Network error"));

    await expect(fetchVerifyResetCode("user@example.com", "fail")).rejects.toThrow("Failed to verify reset code: Network error");
  });
});