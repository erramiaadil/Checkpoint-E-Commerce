import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import { Box, IconButton, Typography } from "@mui/material";

export default function QuantityInput({ value, max = 99, onChange, label }) {
  return (
    <Box
      role="group"
      aria-label={label}
      sx={{
        display: "inline-flex",
        alignItems: "center",
        border: 1,
        borderColor: "outline.main",
        borderRadius: 1,
      }}
    >
      <IconButton
        aria-label="Decrease quantity"
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
        sx={{ borderRadius: 1 }}
      >
        <RemoveIcon fontSize="small" />
      </IconButton>
      <Typography
        aria-live="polite"
        sx={{ minWidth: 28, textAlign: "center", fontWeight: 600 }}
      >
        {value}
      </Typography>
      <IconButton
        aria-label="Increase quantity"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        sx={{ borderRadius: 1 }}
      >
        <AddIcon fontSize="small" />
      </IconButton>
    </Box>
  );
}
