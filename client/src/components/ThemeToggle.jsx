import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import { IconButton, Tooltip } from "@mui/material";
import { useColorScheme } from "@mui/material/styles";

export default function ThemeToggle() {
  // MUI saves the choice in the browser and applies it on the next visit
  const { mode, setMode } = useColorScheme();
  const next = mode === "light" ? "dark" : "light";
  const label = `Switch to ${next} theme`;

  return (
    <Tooltip title={label}>
      <IconButton
        aria-label={label}
        onClick={() => setMode(next)}
        sx={{ color: "text.primary" }}
      >
        {next === "light" ? <LightModeOutlinedIcon /> : <DarkModeOutlinedIcon />}
      </IconButton>
    </Tooltip>
  );
}
