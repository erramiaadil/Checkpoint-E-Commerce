import { Alert, Box, Button, TextField } from "@mui/material";
import { useState } from "react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../utils/format";

const NO_PASSWORDS = { currentPassword: "", newPassword: "" };

export default function AccountForm({ onClose }) {
  const { user, login } = useAuth();
  const [form, setForm] = useState({ name: user.name, ...NO_PASSWORDS });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const field = (name) => ({
    size: "small",
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const { data } = await axiosClient.put("/auth/profile", form);
      const { token, ...updated } = data;
      login(updated, token);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, "We couldn't save your details."));
      setSaving(false);
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{ mt: 2, display: "grid", gap: 2 }}
    >
      {error && <Alert severity="error">{error}</Alert>}
      <TextField label="Name" required autoComplete="name" {...field("name")} />
      <TextField
        label="New password"
        type="password"
        autoComplete="new-password"
        helperText="Leave empty to keep your password"
        slotProps={{ htmlInput: { minLength: 6 } }}
        {...field("newPassword")}
      />
      {form.newPassword && (
        <TextField
          label="Current password"
          type="password"
          required
          autoComplete="current-password"
          {...field("currentPassword")}
        />
      )}
      <Box sx={{ display: "flex", gap: 1 }}>
        <Button type="submit" variant="contained" loading={saving}>
          Save
        </Button>
        <Button disabled={saving} onClick={onClose}>
          Cancel
        </Button>
      </Box>
    </Box>
  );
}
