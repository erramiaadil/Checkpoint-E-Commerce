import { createTheme } from "@mui/material/styles";

// "Night studio": a dark room where the products are the light source.
// "Day studio": the same shop with the blinds up. Lime is too pale to read on
// white, so there it sits on near-black buttons and works as a highlighter.
const night = "#0b0e14";
const lime = "#c8f542";

const dark = {
  primary: { main: lime, dark: "#b2de2c", contrastText: night },
  secondary: { main: lime, contrastText: night },
  info: { main: "#8fb8ff" },
  success: { main: "#6fdca4" },
  warning: { main: "#ffc266" },
  error: { main: "#ff8f85" },
  star: { main: "#ffc266" },
  text: { primary: "#eef1f6", secondary: "#9da7b8" },
  divider: "#262e3c",
  outline: { main: "#64718a" },
  surface: { main: "#151a24" },
  background: { default: night, paper: "#11151e" },
};

const light = {
  primary: { main: night, dark: "#2a3344", contrastText: lime },
  secondary: { main: night, contrastText: lime },
  info: { main: "#1f4fa8" },
  success: { main: "#0b6b4b" },
  warning: { main: "#8a5200" },
  error: { main: "#b3261e" },
  star: { main: "#d99100" },
  text: { primary: night, secondary: "#566072" },
  divider: "#dfe3ea",
  outline: { main: "#838da0" },
  surface: { main: "#f1f3f6" },
  background: { default: "#ffffff", paper: "#ffffff" },
};

// Effects that differ between the themes but aren't plain colours
const darkEffects = {
  colorScheme: "dark",
  "--photo-rest": "brightness(0.78) saturate(0.9)",
  "--photo-lit": "brightness(1.06)",
  "--photo-glow":
    "0 0 0 1px rgba(200, 245, 66, 0.55), 0 10px 44px -6px rgba(200, 245, 66, 0.3)",
  "--lamp": "rgba(200, 245, 66, 0.16)",
  "--autofill": "#1b2230",
  "--status-done": "rgba(111, 220, 164, 0.15)",
  "--status-waiting": "rgba(255, 194, 102, 0.15)",
  "--status-shipped": "rgba(143, 184, 255, 0.15)",
};

const lightEffects = {
  colorScheme: "light",
  "--photo-rest": "none",
  "--photo-lit": "brightness(1.04)",
  "--photo-glow": `0 0 0 3px ${lime}, 0 14px 36px -10px rgba(11, 14, 20, 0.35)`,
  "--lamp": "rgba(200, 245, 66, 0.55)",
  "--autofill": "#f1f3f6",
  "--status-done": "#e1f3ea",
  "--status-waiting": "#fdf0db",
  "--status-shipped": "#e4ecfb",
};

// Archivo's width axis gives headings their wide, technical look
const wide = { fontStretch: "120%", fontWeight: 700 };

const theme = createTheme({
  cssVariables: { colorSchemeSelector: "data-theme" },
  colorSchemes: { light: { palette: light }, dark: { palette: dark } },
  typography: {
    fontFamily: '"Archivo Variable", "Helvetica Neue", Arial, sans-serif',
    h1: {
      ...wide,
      fontSize: "clamp(1.875rem, 3.8vw, 3.25rem)",
      lineHeight: 1.08,
      letterSpacing: "-0.02em",
    },
    h2: {
      ...wide,
      fontSize: "clamp(1.375rem, 2.2vw, 1.875rem)",
      lineHeight: 1.2,
      letterSpacing: "-0.01em",
    },
    h3: { ...wide, fontSize: "1.0625rem", lineHeight: 1.35 },
    body1: { lineHeight: 1.6 },
    button: { textTransform: "none", fontWeight: 650, letterSpacing: 0 },
  },
  shape: { borderRadius: 6 },
  components: {
    MuiCssBaseline: {
      styleOverrides: (theme) => ({
        ":root": darkEffects,
        '[data-theme="light"]': lightEffects,
        body: { fontVariantNumeric: "tabular-nums" },
        "::selection": { background: lime, color: night },
        "a:focus-visible, button:focus-visible": {
          outline: `2px solid ${theme.vars.palette.primary.main}`,
          outlineOffset: 2,
        },
        // Browsers paint saved form details in their own colour
        "input:-webkit-autofill": {
          WebkitBoxShadow: "0 0 0 100px var(--autofill) inset !important",
          WebkitTextFillColor: `${theme.vars.palette.text.primary} !important`,
          caretColor: theme.vars.palette.text.primary,
        },
      }),
    },
    // Remove the grey tint MUI adds to raised surfaces in dark mode
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: ({ theme }) => ({
          whiteSpace: "nowrap",
          // Only filled buttons use the accent, so the main action stands out
          "&.MuiButton-text.MuiButton-colorPrimary:not(.Mui-disabled), &.MuiButton-outlined.MuiButton-colorPrimary:not(.Mui-disabled)":
            { color: theme.vars.palette.text.primary },
          "&.MuiButton-outlined.MuiButton-colorPrimary:not(.Mui-disabled)": {
            borderColor: theme.vars.palette.outline.main,
            "&:hover": {
              borderColor: theme.vars.palette.primary.main,
              color: theme.vars.palette.primary.main,
            },
          },
        }),
        sizeLarge: { padding: "12px 24px", fontSize: "1rem" },
      },
    },
    MuiCard: {
      defaultProps: { variant: "outlined" },
      styleOverrides: { root: { borderRadius: 8 } },
    },
    MuiChip: { styleOverrides: { root: { fontWeight: 600, borderRadius: 4 } } },
    MuiOutlinedInput: {
      styleOverrides: {
        notchedOutline: ({ theme }) => ({
          borderColor: theme.vars.palette.outline.main,
        }),
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderColor: theme.vars.palette.divider,
          padding: "12px 16px",
        }),
        head: ({ theme }) => ({
          fontWeight: 600,
          color: theme.vars.palette.text.secondary,
          whiteSpace: "nowrap",
        }),
      },
    },
    MuiTab: {
      styleOverrides: {
        root: ({ theme }) => ({
          fontSize: "0.95rem",
          "&.Mui-selected": { color: theme.vars.palette.text.primary },
        }),
      },
    },
  },
});

export default theme;
