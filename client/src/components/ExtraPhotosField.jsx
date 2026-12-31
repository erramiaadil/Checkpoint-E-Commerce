import CloseIcon from "@mui/icons-material/Close";
import { Box, Button, IconButton, TextField, Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { imageSrc, shrinkPhoto } from "../utils/image";

const MAX_PHOTOS = 7; // The server allows the same number (models/Product.js)

const isLink = (text) => /^https?:\/\/\S+$/i.test(text);

// More photos for the product page. Each entry has an `id` and either a saved
// `image` address, or a new `photo` with its `preview`, uploaded on saving.
export default function ExtraPhotosField({ photos, onChange }) {
  const [link, setLink] = useState("");
  const [reading, setReading] = useState(false);
  const [error, setError] = useState("");

  // Free the previews' memory when the dialog closes
  const previews = useRef([]);
  useEffect(() => {
    const created = previews.current;
    return () => created.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  const room = MAX_PHOTOS - photos.length;

  const handleFiles = async (e) => {
    const files = [...e.target.files];
    e.target.value = ""; // Allows choosing the same file again
    setError(files.length > room ? `Only ${MAX_PHOTOS} extra photos fit.` : "");
    setReading(true);
    const added = [];
    for (const file of files.slice(0, room)) {
      try {
        const photo = await shrinkPhoto(file);
        const preview = URL.createObjectURL(photo);
        previews.current.push(preview);
        added.push({ id: crypto.randomUUID(), photo, preview });
      } catch {
        setError(`We couldn't read ${file.name}. Choose a JPG, PNG or WebP photo.`);
      }
    }
    onChange((current) => [...current, ...added]);
    setReading(false);
  };

  const addLink = () => {
    const image = link.trim();
    if (!image) return;
    if (!isLink(image)) {
      setError("An image URL starts with http:// or https://");
      return;
    }
    setError("");
    setLink("");
    onChange((current) => [...current, { id: crypto.randomUUID(), image }]);
  };

  return (
    <Box
      role="group"
      aria-labelledby="extra-photos-label"
      sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 1 }}
    >
      <Typography
        id="extra-photos-label"
        variant="body2"
        sx={{ mb: 1.5, fontWeight: 700 }}
      >
        More photos ({photos.length} of {MAX_PHOTOS})
      </Typography>

      {photos.length > 0 && (
        <Box sx={{ mb: 2, display: "flex", flexWrap: "wrap", gap: 1.5 }}>
          {photos.map(({ id, image, preview }, i) => (
            <Box key={id} sx={{ position: "relative" }}>
              <Box
                component="img"
                src={preview ?? imageSrc(image)}
                alt={`Extra photo ${i + 1}`}
                sx={{
                  display: "block",
                  width: 72,
                  height: 72,
                  objectFit: "cover",
                  bgcolor: "surface.main",
                  borderRadius: 1,
                }}
              />
              <IconButton
                size="small"
                aria-label={`Remove extra photo ${i + 1}`}
                onClick={() =>
                  onChange((current) => current.filter((p) => p.id !== id))
                }
                sx={{
                  position: "absolute",
                  top: -8,
                  right: -8,
                  p: 0.25,
                  bgcolor: "background.paper",
                  border: 1,
                  borderColor: "outline.main",
                  "&:hover": { bgcolor: "surface.main" },
                }}
              >
                <CloseIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Box>
          ))}
        </Box>
      )}

      {room > 0 && (
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5 }}>
          <Button component="label" variant="outlined" loading={reading}>
            Upload photos
            <Box
              component="input"
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              aria-label="Upload extra photos"
              onChange={handleFiles}
              tabIndex={-1}
              sx={{ display: "none" }}
            />
          </Button>
          <TextField
            label="Or paste an image URL"
            type="url"
            size="small"
            // Stops the form from saving while a mistyped link is still here
            slotProps={{
              htmlInput: {
                pattern: "[Hh][Tt][Tt][Pp][Ss]?://.+",
                title: "Start with http:// or https://",
              },
            }}
            value={link}
            onChange={(e) => setLink(e.target.value)}
            onBlur={addLink} // So a pasted link isn't forgotten when saving
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              e.preventDefault(); // Add the photo instead of saving the form
              addLink();
            }}
            sx={{ flex: "1 1 200px" }}
          />
        </Box>
      )}
      {error && (
        <Typography
          variant="body2"
          role="alert"
          sx={{ mt: 1, color: "error.main" }}
        >
          {error}
        </Typography>
      )}
    </Box>
  );
}
