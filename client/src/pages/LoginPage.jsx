import { TextField } from "@mui/material";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import AuthForm, { PasswordField } from "../components/AuthForm";
import { useAuth } from "../context/AuthContext";
import usePageTitle from "../hooks/usePageTitle";
import { getErrorMessage } from "../utils/format";
import { isStaff } from "../utils/roles";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  usePageTitle("Sign in");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const { data } = await axiosClient.post("/auth/login", {
        email,
        password,
      });
      const { token, ...user } = data;
      login(user, token);
      // Return to the page that asked for sign-in, if there was one
      navigate(state?.from || (isStaff(user) ? "/admin" : "/"), {
        replace: true,
      });
    } catch (err) {
      setError(getErrorMessage(err, "We couldn't sign you in. Please try again."));
      setSubmitting(false);
    }
  };

  return (
    <AuthForm
      title="Sign in"
      text={
        state?.from === "/checkout"
          ? "Sign in to finish checking out. Your cart is saved."
          : "Check out faster and keep track of your orders."
      }
      error={error}
      submitLabel="Sign in"
      submitting={submitting}
      onSubmit={handleSubmit}
      switchText="New here?"
      switchLabel="Create an account"
      switchTo="/register"
    >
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
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
    </AuthForm>
  );
}
