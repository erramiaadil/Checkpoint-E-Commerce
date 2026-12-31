import { TextField } from "@mui/material";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import AuthForm, { PasswordField } from "../components/AuthForm";
import { useAuth } from "../context/AuthContext";
import usePageTitle from "../hooks/usePageTitle";
import { getErrorMessage } from "../utils/format";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  usePageTitle("Create account");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Use at least 6 characters for your password.");
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await axiosClient.post("/auth/register", {
        name,
        email,
        password,
      });
      const { token, ...user } = data;
      login(user, token);
      navigate(state?.from || "/", { replace: true });
    } catch (err) {
      setError(
        getErrorMessage(err, "We couldn't create your account. Please try again."),
      );
      setSubmitting(false);
    }
  };

  return (
    <AuthForm
      title="Create account"
      text="Save your details and follow your orders in one place."
      error={error}
      submitLabel="Create account"
      submitting={submitting}
      onSubmit={handleSubmit}
      switchText="Already have an account?"
      switchLabel="Sign in"
      switchTo="/login"
    >
      <TextField
        label="Full name"
        required
        fullWidth
        autoComplete="name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <TextField
        label="Email"
        type="email"
        required
        fullWidth
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <PasswordField
        autoComplete="new-password"
        helperText="At least 6 characters"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
    </AuthForm>
  );
}
