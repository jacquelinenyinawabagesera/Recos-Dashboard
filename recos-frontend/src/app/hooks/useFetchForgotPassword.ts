import { useState } from "react";
import { fetchForgotPassword } from "../utils/fetchForgotPassword";

export function useForgotPasswordRequest() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const requestCode = async (email: string) => {
    setLoading(true);
    setError(null);
    setSuccess(false);
    try {
      const response: { detail?: string } = await fetchForgotPassword(email);
      setLoading(false);

      if (response.detail && response.detail.toLowerCase().includes("code sent")) {
        setSuccess(true);
      } else {
        setError(response.detail || "Failed to send code. Please try again.");
      }
    } catch (err) {
      setLoading(false);
      if (err instanceof Error && err.message) {
        setError(err.message);
      } else {
        setError("Failed to send code. Please try again.");
      }
    }
  };

  return { loading, error, success, requestCode };
}