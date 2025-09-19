export async function fetchVerifyResetCode(email: string, code: string) {
  try {
    const response = await fetch("/api/verify-reset-code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code }),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Something went wrong during code verification");
    }
    return await response.json();
  } catch (error) {
    throw new Error("Failed to verify reset code: " + (error as Error).message);
  }
}