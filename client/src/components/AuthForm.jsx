import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import {
  Alert,
  Box,
  Button,
  Container,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

export function PasswordField(props) {
  const [visible, setVisible] = useState(false);

  return (
    <TextField
      label="Password"
      type={visible ? "text" : "password"}
      required
      fullWidth
      slotProps={{
        input: {
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                edge="end"
                aria-label={visible ? "Hide password" : "Show password"}
                onClick={() => setVisible(!visible)}
              >
                {visible ? (
                  <VisibilityOffOutlinedIcon />
                ) : (
                  <VisibilityOutlinedIcon />
                )}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
      {...props}
    />
  );
}

export default function AuthForm({
  title,
  text,
  error,
  submitLabel,
  submitting,
  onSubmit,
  switchText,
  switchLabel,
  switchTo,
  children,
}) {
  const { state } = useLocation();

  return (
    <Container maxWidth="xs" sx={{ pt: { xs: 5, md: 9 } }}>
      <Typography variant="h2" component="h1">
        {title}
      </Typography>
      <Typography sx={{ mt: 1, mb: 3.5, color: "text.secondary" }}>
        {text}
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2.5 }}>
          {error}
        </Alert>
      )}

      <Box component="form" onSubmit={onSubmit} sx={{ display: "grid", gap: 2.5 }}>
        {children}
        <Button
          type="submit"
          variant="contained"
          size="large"
          fullWidth
          loading={submitting}
        >
          {submitLabel}
        </Button>
      </Box>

      <Typography sx={{ mt: 3 }}>
        {switchText}{" "}
        <Box
          component={Link}
          to={switchTo}
          state={state}
          sx={{ color: "inherit", fontWeight: 600 }}
        >
          {switchLabel}
        </Box>
      </Typography>
    </Container>
  );
}
