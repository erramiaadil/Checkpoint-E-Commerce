import AddPhotoAlternateOutlinedIcon from "@mui/icons-material/AddPhotoAlternateOutlined";
import { Box, Button, TextField, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { imageSrc, isUploaded, shrinkPhoto } from "../utils/image";

// A product photo, either uploaded or linked. The last one chosen is used.
// `photo` is a new file waiting to be uploaded; `image` is the saved address.
export default function ImageField({ image, photo, onImage, onPhoto }) {
  const [preview, setPreview] = useState("");
  const [reading, setReading] = useState(false);
  const [error, setError] = useState("");

  // Free the preview's memory once it is replaced or the dialog closes
  useEffect(() => () => URL.revokeObjectURL(preview), [preview]);

  const handleFile = async (e) => {
    const [file] = e.target.files;
    e.target.value = ""; // Allows choosing the same file again
    if (!file) return;

    setError("");
    setReading(true);
    try {
      const smaller = await shrinkPhoto(file);
      setPreview(URL.createObjectURL(smaller));
      onPhoto(smaller);
    } catch {
      setError("We couldn't read that file. Choose a JPG, PNG or WebP photo.");
    } finally {
      setReading(false);
    }
  };

  const uploaded = Boolean(photo) || isUploaded(image);
  const src = photo ? preview : imageSrc(image);

  return (
    <Box
      role="group"
      aria-labelledby="product-image-label"
      sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 1 }}
    >
      <Typography
        id="product-image-label"
        variant="body2"
        sx={{ mb: 1.5, fontWeight: 700 }}
      >
        Product image
      </Typography>
      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <Box
          sx={{
            flexShrink: 0,
            width: 96,
            height: 96,
            display: "grid",
            placeItems: "center",
            overflow: "hidden",
            color: "text.secondary",
            bgcolor: "surface.main",
            borderRadius: 1,
            "& img": { width: 96, height: 96, objectFit: "cover" },
          }}
        >
          {src ? (
            <img key={src} src={src} alt="Preview" />
          ) : (
            <AddPhotoAlternateOutlinedIcon />
          )}
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Button component="label" variant="outlined" loading={reading}>
            {uploaded ? "Replace photo" : "Upload photo"}
            <Box
              component="input"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              aria-label="Upload photo"
              onChange={handleFile}
              tabIndex={-1}
              sx={{ display: "none" }}
            />
          </Button>
          {photo && (
            <Button onClick={() => onPhoto(null)} sx={{ ml: 1 }}>
              Undo
            </Button>
          )}
          <Typography
            variant="body2"
            role="status"
            sx={{ mt: 1, color: error ? "error.main" : "text.secondary" }}
          >
            {error ||
              (photo && "New photo, uploaded when you save") ||
              (uploaded && "Using an uploaded photo") ||
              "JPG, PNG or WebP"}
          </Typography>
        </Box>
      </Box>
      <TextField
        label="Or paste an image URL"
        type="url"
        size="small"
        fullWidth
        required={!uploaded}
        value={uploaded ? "" : image}
        onChange={(e) => {
          setError("");
          onPhoto(null);
          onImage(e.target.value);
        }}
        sx={{ mt: 2 }}
      />
    </Box>
  );
}
