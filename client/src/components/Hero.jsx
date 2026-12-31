import { Box, Button, GlobalStyles, Typography } from "@mui/material";
import { keyframes } from "@mui/material/styles";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { formatPrice } from "../utils/format";
import { imageSrc } from "../utils/image";

// In the dark theme the banner photo is almost black and the visitor's cursor
// is the lamp. --beam-x and --beam-y place the light, --beam-size is its radius
// and --beam-haze is the strength of the glow in the air around it.
const FULLY_LIT = "1600px";

// Registering the values as real CSS types lets the browser animate them
const beamProperties = (
  <GlobalStyles
    styles={{
      "@property --beam-x": {
        syntax: '"<percentage>"',
        inherits: "true",
        initialValue: "50%",
      },
      "@property --beam-y": {
        syntax: '"<percentage>"',
        inherits: "true",
        initialValue: "50%",
      },
      "@property --beam-size": {
        syntax: '"<length>"',
        inherits: "true",
        initialValue: "0px",
      },
      "@property --beam-haze": {
        syntax: '"<number>"',
        inherits: "true",
        initialValue: "0",
      },
    }}
  />
);

// Touch screens have no cursor: the light crosses once, then stays on
const sweep = keyframes({
  "0%": { "--beam-x": "-20%", "--beam-size": "170px", "--beam-haze": "1" },
  "65%": { "--beam-x": "85%", "--beam-size": "170px", "--beam-haze": "1" },
  "100%": { "--beam-x": "50%", "--beam-size": FULLY_LIT, "--beam-haze": "0" },
});

const NO_MOTION = "@media (prefers-reduced-motion: reduce)";

export default function Hero({ product }) {
  const sectionRef = useRef(null);
  const photoRef = useRef(null);

  // Styles are set directly, so moving the mouse never re-renders the page
  const moveLamp = (event) => {
    if (event.pointerType === "touch") return;
    const photo = photoRef.current.getBoundingClientRect();
    const x = ((event.clientX - photo.left) / photo.width) * 100;
    const y = ((event.clientY - photo.top) / photo.height) * 100;
    sectionRef.current.style.setProperty("--beam-x", `${x}%`);
    sectionRef.current.style.setProperty("--beam-y", `${y}%`);
  };

  const restLamp = () => {
    sectionRef.current.style.removeProperty("--beam-x");
    sectionRef.current.style.removeProperty("--beam-y");
  };

  return (
    <Box
      component="section"
      ref={sectionRef}
      onPointerMove={moveLamp}
      onPointerLeave={restLamp}
      sx={(theme) => ({
        display: "grid",
        gridTemplateColumns: { md: "minmax(0, 5fr) minmax(0, 7fr)" },
        // A studio lamp just out of frame, above the headline
        bgcolor: "surface.main",
        backgroundImage:
          "radial-gradient(90% 120% at 12% -10%, var(--lamp), transparent 60%)",
        borderRadius: 2,
        overflow: "hidden",
        ...theme.applyStyles("dark", {
          "--beam-x": "52%",
          "--beam-y": "48%",
          "--beam-size": "250px",
          "--beam-haze": "1",
          transition:
            "--beam-x 0.7s ease-out, --beam-y 0.7s ease-out, --beam-size 0.7s ease-out, --beam-haze 0.7s ease-out",
          "&:hover": {
            transitionDuration: "0.12s, 0.12s, 0.7s, 0.7s",
          },
          // Reaching for the button brings the lights up
          "&:has(a:hover), &:has(a:focus-visible)": {
            "--beam-size": FULLY_LIT,
            "--beam-haze": "0",
          },
          "@media (hover: none)": {
            animation: `${sweep} 2.6s ease-in-out 0.4s both`,
            // Wait for the photo, so slow connections see the sweep too
            "&:not([data-loaded])": { animationPlayState: "paused" },
          },
          [NO_MOTION]: { animation: "none", transition: "none" },
        }),
      })}
    >
      {beamProperties}
      <Box
        sx={{
          order: { xs: 1, md: 0 },
          alignSelf: "center",
          p: { xs: 3, sm: 5, lg: 8 },
        }}
      >
        <Typography variant="h1">{product.name}</Typography>
        <Typography sx={{ mt: 2, maxWidth: 440, color: "text.secondary" }}>
          {product.description}
        </Typography>
        <Box
          sx={{
            mt: { xs: 3, md: 4 },
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 2.5,
          }}
        >
          <Button
            component={Link}
            to={`/product/${product._id}`}
            variant="contained"
            size="large"
          >
            Shop now
          </Button>
          <Typography sx={{ fontSize: "1.25rem", fontWeight: 700 }}>
            {formatPrice(product.price)}
          </Typography>
        </Box>
      </Box>
      <Box
        ref={photoRef}
        sx={(theme) => ({
          position: "relative",
          height: { xs: 260, sm: 360, md: 520 },
          "& img": {
            display: "block",
            width: "100%",
            height: "100%",
            objectFit: "cover",
          },
          "& .beam": { display: "none" },
          ...theme.applyStyles("dark", {
            // Let the photo fall off into the dark beside the text
            maskImage: {
              xs: "linear-gradient(to top, transparent, #000 35%)",
              md: "linear-gradient(to right, transparent, #000 40%)",
            },
            "& .unlit": { filter: "brightness(0.2) saturate(0.6)" },
            "& .beam": {
              display: "block",
              position: "absolute",
              inset: 0,
              maskImage:
                "radial-gradient(circle var(--beam-size) at var(--beam-x) var(--beam-y), #000 30%, transparent)",
            },
            // A little light in the air, so the beam shows on black photos too
            "& .beam::after": {
              content: '""',
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(circle 280px at var(--beam-x) var(--beam-y), rgba(226, 245, 170, 0.2), transparent)",
              mixBlendMode: "screen",
              opacity: "var(--beam-haze)",
            },
            "& .beam img": { filter: "brightness(1.2)" },
            // Without motion, show the plain photo
            [NO_MOTION]: {
              "& .unlit": { filter: "none" },
              "& .beam": { display: "none" },
            },
          }),
        })}
      >
        <img
          className="unlit"
          src={imageSrc(product.image)}
          alt={product.name}
          onLoad={() => sectionRef.current.setAttribute("data-loaded", "")}
        />
        <div className="beam" aria-hidden="true">
          <img src={imageSrc(product.image)} alt="" />
        </div>
      </Box>
    </Box>
  );
}
