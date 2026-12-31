import { Box, Button, TextField, Typography } from "@mui/material";
import { useState } from "react";
import axiosClient from "../api/axiosClient";
import { LOW_STOCK_LIMIT } from "../constants";
import { getErrorMessage } from "../utils/format";

const levelOf = (stock) => {
  if (stock <= 0) return { text: "Sold out", color: "error.main" };
  if (stock <= LOW_STOCK_LIMIT) return { text: "Low", color: "warning.main" };
  return null;
};

export default function StockEditor({ product, onUpdated, onError }) {
  const [draft, setDraft] = useState(null); // null while not being edited
  const [saving, setSaving] = useState(false);

  const value = draft ?? String(product.stock);
  const valid = /^\d+$/.test(value);
  const changed = draft !== null && draft !== String(product.stock);
  const level = levelOf(product.stock);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!changed || !valid) return;
    onError("");
    setSaving(true);
    try {
      const { data } = await axiosClient.put(`/products/${product._id}/stock`, {
        stock: Number(value),
        previous: product.stock,
      });
      onUpdated(data);
    } catch (err) {
      onError(getErrorMessage(err, "We couldn't update the stock."));
      // The stock may have changed since the page loaded, so show the latest
      await axiosClient
        .get(`/products/${product._id}`)
        .then(({ data }) => onUpdated(data))
        .catch(() => {});
    }
    setDraft(null);
    setSaving(false);
  };

  return (
    <Box
      component="form"
      noValidate
      onSubmit={handleSubmit}
      sx={{ display: "flex", alignItems: "center", gap: 1 }}
    >
      <TextField
        size="small"
        type="number"
        value={value}
        disabled={saving}
        error={!valid}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && setDraft(null)}
        slotProps={{
          htmlInput: {
            min: 0,
            step: 1,
            "aria-label": `Stock of ${product.name}`,
          },
        }}
        sx={{ width: 88 }}
      />
      <Box sx={{ minWidth: 72 }}>
        {changed ? (
          <Button
            type="submit"
            size="small"
            variant="contained"
            loading={saving}
            disabled={!valid}
            aria-label={`Save stock of ${product.name}`}
          >
            Save
          </Button>
        ) : (
          level && (
            <Typography
              variant="body2"
              sx={{ color: level.color, fontWeight: 600 }}
            >
              {level.text}
            </Typography>
          )
        )}
      </Box>
    </Box>
  );
}
