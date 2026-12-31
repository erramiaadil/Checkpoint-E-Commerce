// The shop's signature: photos light up when pointed at or focused. In the dark
// theme they rest slightly dimmed. The --photo values are set in theme.js. Touch screens have no hover, so there they are always lit.
// Use litFrame on the photo's box and litTrigger on the link around it.
export const litFrame = {
  overflow: "hidden",
  borderRadius: 2,
  bgcolor: "surface.main",
  transition: "box-shadow 0.35s ease",
  "& img": {
    display: "block",
    width: "100%",
    height: "100%",
    objectFit: "cover",
    transition: "filter 0.35s ease",
    "@media (hover: hover)": { filter: "var(--photo-rest)" },
  },
  "@media (prefers-reduced-motion: reduce)": {
    transition: "none",
    "& img": { transition: "none" },
  },
};

export const litTrigger = {
  "&:hover .lit-frame, &:focus-visible .lit-frame": {
    boxShadow: "var(--photo-glow)",
  },
  "&:hover .lit-frame img, &:focus-visible .lit-frame img": {
    filter: "var(--photo-lit)",
  },
};
