import { Box } from "@mui/material";
import { imageSrc } from "../utils/image";

export default function ProductThumb({ src, alt = "", size = 72 }) {
  return (
    <Box
      component="img"
      src={imageSrc(src)}
      alt={alt}
      sx={{
        width: size,
        height: size,
        flexShrink: 0,
        objectFit: "cover",
        borderRadius: 1,
        bgcolor: "surface.main",
      }}
    />
  );
}
