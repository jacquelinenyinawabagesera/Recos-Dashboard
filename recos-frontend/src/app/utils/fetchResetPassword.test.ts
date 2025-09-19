import { fetchResetPassword } from "./fetchResetPassword";

global.fetch = jest.fn();

describe("fetchResetPassword", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns result when response is ok", async () => {
    const mockResult = { message: "Password reset successful" };
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResult,
    });

    const result = await fetchResetPassword("newpass", "newpass");
    expect(fetch).toHaveBeenCalledWith("/api/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ new_password: "newpass", confirm_password: "newpass" }),
    });
    expect(result).toEqual(mockResult);
  });

  it("throws error with detail message when response is not ok", async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ detail: "Invalid token" }),
    });

    await expect(fetchResetPassword("bad", "bad")).rejects.toThrow("Invalid token");
  });

  it("throws generic error when response is not ok and no detail", async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({}),
    });

    await expect(fetchResetPassword("bad", "bad")).rejects.toThrow("Something went wrong during reset password");
  });

  it("throws error when fetch fails", async () => {
    (fetch as jest.Mock).mockRejectedValueOnce(new Error("Network error"));

    await expect(fetchResetPassword("fail", "fail")).rejects.toThrow("Failed to reset password: Network error");
  });
});