import {
  Box,
  Button,
  FormControlLabel,
  MenuItem,
  Slider,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { formatPrice } from "../utils/format";

const Group = ({ title, children }) => (
  <Box sx={{ pt: 2.5, borderTop: 1, borderColor: "divider" }}>
    <Typography component="h2" sx={{ mb: 1, fontWeight: 700 }}>
      {title}
    </Typography>
    {children}
  </Box>
);

function PriceSlider({ limits, value, onCommit }) {
  // Follow the handle while dragging, and filter once it is released. The
  // address bar updates a moment later, so hold the new range until it matches;
  // otherwise quick key presses would start again from the old one.
  const [draft, setDraft] = useState(null);
  if (draft && draft[0] === value[0] && draft[1] === value[1]) setDraft(null);
  const range = draft ?? value;

  return (
    <>
      <Box sx={{ px: 1.25 }}>
        <Slider
          value={range}
          min={limits[0]}
          max={limits[1]}
          disableSwap
          getAriaLabel={(index) => (index === 0 ? "Lowest price" : "Highest price")}
          getAriaValueText={formatPrice}
          onChange={(e, next) => setDraft(next)}
          onChangeCommitted={(e, next) => onCommit(next)}
        />
      </Box>
      <Typography
        variant="body2"
        sx={{
          display: "flex",
          justifyContent: "space-between",
          color: "text.secondary",
        }}
      >
        <span>${range[0]}</span>
        <span>${range[1]}</span>
      </Typography>
    </>
  );
}

export default function FilterPanel({
  sorts,
  sort,
  onSort,
  categories,
  category,
  onCategory,
  priceLimits,
  price,
  onPrice,
  inStock,
  onInStock,
  hasFilters,
  onClear,
}) {
  return (
    <Box sx={{ display: "grid", gap: 2.5 }}>
      <TextField
        select
        fullWidth
        size="small"
        label="Sort by"
        value={sort}
        onChange={(e) => onSort(e.target.value)}
      >
        {Object.entries(sorts).map(([value, label]) => (
          <MenuItem key={value} value={value}>
            {label}
          </MenuItem>
        ))}
      </TextField>

      <Group title="Category">
        {categories.map(({ name, count }) => {
          const selected = name === category;
          return (
            <Box
              key={name}
              component="button"
              type="button"
              aria-pressed={selected}
              onClick={() => onCategory(name)}
              sx={{
                display: "flex",
                justifyContent: "space-between",
                width: "100%",
                px: 1.25,
                py: 1,
                font: "inherit",
                fontWeight: selected ? 700 : 400,
                color: "text.primary",
                textAlign: "left",
                cursor: "pointer",
                bgcolor: selected ? "surface.main" : "transparent",
                border: 0,
                borderLeft: 2,
                borderColor: selected ? "primary.main" : "transparent",
                "&:hover": { bgcolor: "surface.main" },
              }}
            >
              {name === "All" ? "All products" : name}
              <Box component="span" sx={{ color: "text.secondary" }}>
                {count}
              </Box>
            </Box>
          );
        })}
      </Group>

      {priceLimits[0] < priceLimits[1] && (
        <Group title="Price">
          <PriceSlider
            limits={priceLimits}
            value={price}
            onCommit={onPrice}
          />
        </Group>
      )}

      <Group title="Availability">
        <FormControlLabel
          control={
            <Switch
              checked={inStock}
              onChange={(e) => onInStock(e.target.checked)}
            />
          }
          label="In stock only"
        />
      </Group>

      {hasFilters && (
        <Button variant="outlined" onClick={onClear}>
          Clear filters
        </Button>
      )}
    </Box>
  );
}
