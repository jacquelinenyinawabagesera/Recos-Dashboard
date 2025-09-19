import { useState } from "react";
import { fetchResetPassword } from "../utils/fetchResetPassword";

export function useResetPassword() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const resetPassword = async (
    newPassword: string,
    confirmPassword: string
  ) => {
    setLoading(true);
    setError(null);
    setSuccess(false);
    try {
      const response = await fetchResetPassword(newPassword, confirmPassword);
      setLoading(false);
      if (response.detail && response.detail.toLowerCase().includes("successful")) {
        setSuccess(true);
      } else {
        setError(response.detail || "Reset failed");
      }
    } catch (err) {
      setLoading(false);
      setError("Failed to reset password. Please try again.");
    }
  };

  return { loading, error, success, resetPassword };
}