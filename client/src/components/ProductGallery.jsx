import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import CloseIcon from "@mui/icons-material/Close";
import { Box, Dialog, IconButton, Typography } from "@mui/material";
import { useState } from "react";
import { imageSrc } from "../utils/image";

function EnlargedPhoto({ photos, index, name, onIndex, onClose }) {
  const several = photos.length > 1;
  const step = (by) => onIndex((index + by + photos.length) % photos.length);

  return (
    <Dialog
      open
      fullScreen
      onClose={onClose}
      aria-label={`Photos of ${name}`}
      onKeyDown={(e) => {
        if (several && e.key === "ArrowLeft") step(-1);
        if (several && e.key === "ArrowRight") step(1);
      }}
    >
      <Box
        sx={{
          px: 2,
          py: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Typography aria-live="polite">
          {several && `${index + 1} of ${photos.length}`}
        </Typography>
        <IconButton autoFocus aria-label="Close photos" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Box>
      <Box
        sx={{ flex: 1, minHeight: 0, px: { xs: 1, md: 9 }, pb: { xs: 1, md: 3 } }}
      >
        <Box
          component="img"
          src={imageSrc(photos[index])}
          alt={several ? `${name}, photo ${index + 1}` : name}
          sx={{
            display: "block",
            width: "100%",
            height: "100%",
            objectFit: "contain",
          }}
        />
      </Box>
      {several &&
        [
          { label: "Previous photo", by: -1, side: "left", Icon: ChevronLeftIcon },
          { label: "Next photo", by: 1, side: "right", Icon: ChevronRightIcon },
        ].map(({ label, by, side, Icon }) => (
          <IconButton
            key={label}
            aria-label={label}
            onClick={() => step(by)}
            sx={{
              position: "absolute",
              top: "50%",
              [side]: 12,
              bgcolor: "background.paper",
              border: 1,
              borderColor: "outline.main",
              "&:hover": { bgcolor: "surface.main" },
            }}
          >
            <Icon />
          </IconButton>
        ))}
    </Dialog>
  );
}

export default function ProductGallery({ photos, name }) {
  const [index, setIndex] = useState(0);
  const [enlarged, setEnlarged] = useState(false);
  const several = photos.length > 1;

  const buttonSx = {
    display: "block",
    p: 0,
    border: 0,
    borderRadius: 2,
    overflow: "hidden",
    bgcolor: "surface.main",
    "& img": {
      display: "block",
      width: "100%",
      height: "100%",
      objectFit: "cover",
    },
    "&:focus-visible": {
      outline: "2px solid",
      outlineColor: "primary.main",
      outlineOffset: "2px",
    },
  };

  return (
    <Box>
      <Box
        component="button"
        type="button"
        aria-label="Enlarge photo"
        onClick={() => setEnlarged(true)}
        sx={{
          ...buttonSx,
          width: "100%",
          aspectRatio: { xs: "1 / 1", md: "6 / 5" },
          cursor: "zoom-in",
        }}
      >
        <img
          src={imageSrc(photos[index])}
          alt={several ? `${name}, photo ${index + 1}` : name}
        />
      </Box>

      {several && (
        <Box sx={{ mt: 1.5, display: "flex", flexWrap: "wrap", gap: 1.5 }}>
          {photos.map((photo, i) => (
            <Box
              key={photo + i}
              component="button"
              type="button"
              aria-label={`Show photo ${i + 1}`}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              sx={{
                ...buttonSx,
                width: { xs: 60, md: 76 },
                height: { xs: 60, md: 76 },
                borderRadius: 1,
                cursor: "pointer",
                boxShadow: (theme) =>
                  i === index
                    ? `0 0 0 2px ${theme.vars.palette.primary.main}`
                    : "none",
              }}
            >
              <img src={imageSrc(photo)} alt="" />
            </Box>
          ))}
        </Box>
      )}

      {enlarged && (
        <EnlargedPhoto
          photos={photos}
          index={index}
          name={name}
          onIndex={setIndex}
          onClose={() => setEnlarged(false)}
        />
      )}
    </Box>
  );
}
