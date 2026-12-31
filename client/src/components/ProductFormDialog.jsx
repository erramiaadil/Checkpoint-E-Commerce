import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField,
} from "@mui/material";
import { useState } from "react";
import axiosClient from "../api/axiosClient";
import { useCatalog } from "../context/CatalogContext";
import { getErrorMessage } from "../utils/format";
import { uploadPhoto } from "../utils/image";
import ExtraPhotosField from "./ExtraPhotosField";
import ImageField from "./ImageField";
import SpecsField from "./SpecsField";

// Adds a product, or edits one when `product` is given.
// Render it only while open so each use starts with fresh values.
export default function ProductFormDialog({ product, onClose, onSaved }) {
  const { allCategories } = useCatalog();
  const [form, setForm] = useState({
    name: product?.name ?? "",
    price: product?.price ?? "",
    stock: product?.stock ?? "",
    category: product?.category ?? allCategories[0] ?? "",
    image: product?.image ?? "",
    description: product?.description ?? "",
  });
  const [photo, setPhoto] = useState(null);
  // Rows need an id of their own, so removing one doesn't mix up the others
  const [extras, setExtras] = useState(() =>
    (product?.images ?? []).map((image) => ({
      id: crypto.randomUUID(),
      image,
    })),
  );
  const [specs, setSpecs] = useState(() =>
    (product?.specs ?? []).map((spec) => ({
      id: crypto.randomUUID(),
      ...spec,
    })),
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const field = (name) => ({
    name,
    required: true,
    fullWidth: true,
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      let { image } = form;
      if (photo) {
        image = await uploadPhoto(photo);
        // If saving fails below, trying again won't upload it twice
        setForm((prev) => ({ ...prev, image }));
        setPhoto(null);
      }
      const images = [];
      for (const extra of extras) {
        const saved = extra.image ?? (await uploadPhoto(extra.photo));
        images.push(saved);
        setExtras((prev) =>
          prev.map((p) => (p.id === extra.id ? { ...p, image: saved } : p)),
        );
      }
      const payload = {
        ...form,
        image,
        images,
        specs: specs
          .map(({ label, value }) => ({
            label: label.trim(),
            value: value.trim(),
          }))
          .filter(({ label, value }) => label || value),
        price: Number(form.price),
        stock: Number(form.stock),
      };

      if (product) {
        await axiosClient.put(`/products/${product._id}`, payload);
      } else {
        await axiosClient.post("/products", payload);
      }
      onSaved();
    } catch (err) {
      setError(getErrorMessage(err, "We couldn't save this product."));
      setSaving(false);
    }
  };

  // Keep a category that isn't in the standard list selectable
  const options =
    !form.category || allCategories.includes(form.category)
      ? allCategories
      : [...allCategories, form.category];

  return (
    <Dialog open onClose={() => !saving && onClose()} maxWidth="sm" fullWidth>
      <Box component="form" onSubmit={handleSubmit}>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {product ? "Edit product" : "Add product"}
        </DialogTitle>
        <DialogContent
          dividers
          sx={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1fr)",
            gap: 2.5,
            maxHeight: "65vh",
            overflowY: "auto",
          }}
        >
          {error && <Alert severity="error">{error}</Alert>}
          <TextField label="Product name" {...field("name")} />
          <Box sx={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 2 }}>
            <TextField
              label="Price ($)"
              type="number"
              slotProps={{ htmlInput: { min: 0, step: "0.01" } }}
              {...field("price")}
            />
            <TextField
              label="Stock"
              type="number"
              slotProps={{ htmlInput: { min: 0, step: 1 } }}
              {...field("stock")}
            />
          </Box>
          <TextField select label="Category" {...field("category")}>
            {options.map((category) => (
              <MenuItem key={category} value={category}>
                {category}
              </MenuItem>
            ))}
          </TextField>
          <ImageField
            image={form.image}
            photo={photo}
            onImage={(image) => setForm({ ...form, image })}
            onPhoto={setPhoto}
          />
          <ExtraPhotosField photos={extras} onChange={setExtras} />
          <TextField
            label="Description"
            multiline
            rows={3}
            {...field("description")}
          />
          <SpecsField specs={specs} onChange={setSpecs} />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button disabled={saving} onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" loading={saving}>
            {product ? "Save changes" : "Add product"}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
