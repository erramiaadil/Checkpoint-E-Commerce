import { Box } from "@mui/material";

export default function Logo({ sx, ...props }) {
  return (
    <Box
      component="span"
      sx={{
        color: "text.primary",
        fontSize: { xs: "1.25rem", md: "1.5rem" },
        fontStretch: "125%",
        fontWeight: 800,
        letterSpacing: "-0.03em",
        textDecoration: "none",
        whiteSpace: "nowrap",
        ...sx,
      }}
      {...props}
    >
      After
      <Box
        component="span"
        sx={(theme) => ({
          // Marked with a highlighter by day, glowing by night
          px: "0.14em",
          ml: "0.06em",
          borderRadius: "0.16em",
          bgcolor: "#c8f542",
          ...theme.applyStyles("dark", {
            px: 0,
            ml: 0,
            bgcolor: "transparent",
            color: "#c8f542",
            textShadow: "0 0 18px rgba(200, 245, 66, 0.55)",
          }),
        })}
      >
        lit
      </Box>
    </Box>
  );
}
