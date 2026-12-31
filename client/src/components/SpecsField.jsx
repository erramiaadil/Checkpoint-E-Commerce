import CloseIcon from "@mui/icons-material/Close";
import { Box, Button, IconButton, TextField, Typography } from "@mui/material";

const MAX_SPECS = 20; // The server allows the same number (models/Product.js)

// Rows of details such as "Battery life" and "Up to 30 hours"
export default function SpecsField({ specs, onChange }) {
  const change = (id, name) => (e) =>
    onChange(
      specs.map((spec) =>
        spec.id === id ? { ...spec, [name]: e.target.value } : spec,
      ),
    );

  return (
    <Box
      role="group"
      aria-labelledby="specs-label"
      sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 1 }}
    >
      <Typography
        id="specs-label"
        variant="body2"
        sx={{ mb: 1.5, fontWeight: 700 }}
      >
        Specifications
      </Typography>
      <Box sx={{ display: "grid", gap: 1.5 }}>
        {specs.map(({ id, label, value }, i) => (
          <Box
            key={id}
            sx={{
              display: "grid",
              gridTemplateColumns: "minmax(0, 2fr) minmax(0, 3fr) auto",
              alignItems: "center",
              gap: 1,
            }}
          >
            {/* An empty row is left out, but half a row is a mistake */}
            <TextField
              size="small"
              placeholder="Weight"
              value={label}
              required={Boolean(value.trim())}
              onChange={change(id, "label")}
              slotProps={{
                htmlInput: {
                  maxLength: 60,
                  "aria-label": `Specification ${i + 1} name`,
                },
              }}
            />
            <TextField
              size="small"
              placeholder="250 g"
              value={value}
              required={Boolean(label.trim())}
              onChange={change(id, "value")}
              slotProps={{
                htmlInput: {
                  maxLength: 200,
                  "aria-label": `Specification ${i + 1} value`,
                },
              }}
            />
            <IconButton
              size="small"
              aria-label={`Remove specification ${i + 1}`}
              onClick={() => onChange(specs.filter((spec) => spec.id !== id))}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>
        ))}
        {specs.length < MAX_SPECS && (
          <Box>
            <Button
              variant="outlined"
              onClick={() =>
                onChange([
                  ...specs,
                  { id: crypto.randomUUID(), label: "", value: "" },
                ])
              }
            >
              Add specification
            </Button>
          </Box>
        )}
      </Box>
    </Box>
  );
}
