import { useState } from "react";
import { fetchForgotPassword } from "../utils/fetchForgotPassword";

export function useForgotPasswordRequest() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const requestCode = async (inputEmail: string) => {
    setLoading(true);
    setError(null);
    setSuccess(false);
    try {
      const response = await fetchForgotPassword(inputEmail);
      if (
        response.detail &&
        response.detail.toLowerCase().includes("code sent")
      ) {
        setSuccess(true);
      } else {
        setError(response.detail || "Failed to send code");
      }
    } catch (err: any) {
      setError(err.message || "Failed to send code. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, success, requestCode };
}