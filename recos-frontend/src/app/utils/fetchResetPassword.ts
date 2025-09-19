export async function fetchResetPassword(new_password: string, confirm_password: string) {
  try {
    const response = await fetch("/api/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ new_password, confirm_password }),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || "Something went wrong during reset password");
    }
    return await response.json();
  } catch (error) {
    throw new Error("Failed to reset password: " + (error as Error).message);
  }
}