import { fetchForgotPassword } from "./fetchForgotPassword";

global.fetch = jest.fn();

describe("fetchForgotPassword", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return result when response is ok", async () => {
    const mockResult = { message: "Email sent" };
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResult,
    });

    const result = await fetchForgotPassword("test@example.com");
    expect(fetch).toHaveBeenCalledWith("/api/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "test@example.com" }),
    });
    expect(result).toEqual(mockResult);
  });

  it("should throw error with detail message when response is not ok", async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ detail: "Invalid email" }),
    });

    await expect(fetchForgotPassword("invalid@example.com")).rejects.toThrow(
      "Invalid email"
    );
  });

  it("should throw generic error message when response is not ok and no detail", async () => {
    (fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({}),
    });

    await expect(fetchForgotPassword("test@example.com")).rejects.toThrow(
      "Something went wrong during forgot password"
    );
  });

  it("should throw error when fetch fails", async () => {
    (fetch as jest.Mock).mockRejectedValueOnce(new Error("Network error"));

    await expect(fetchForgotPassword("test@example.com")).rejects.toThrow(
      "Failed to send forgot password request: Network error"
    );
  });
});