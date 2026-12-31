import { Box, Button, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { formatPrice } from "../utils/format";

// Keeps the price and button within reach on phones, once the page has been
// scrolled past the main button. Being sticky, it ends above the footer.
export default function BuyBar({ product, qty, buttonRef, onAdd }) {
  const [passed, setPassed] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setPassed(!entry.isIntersecting),
      // The header covers the top. Everything below the screen counts as
      // visible, so jumping straight past the button is noticed too.
      { rootMargin: "-120px 0px 100000px" },
    );
    observer.observe(buttonRef.current);
    return () => observer.disconnect();
  }, [buttonRef]);

  return (
    <Box
      role="region"
      aria-label="Buy this product"
      sx={{
        display: { xs: "flex", md: "none" },
        visibility: passed ? "visible" : "hidden",
        opacity: passed ? 1 : 0,
        transition: "opacity 150ms, visibility 150ms",
        position: "sticky",
        bottom: 0,
        zIndex: 10,
        // Reach the edges of the screen, past the page's own margins
        mx: { xs: -2, sm: -3 },
        mt: 4,
        px: { xs: 2, sm: 3 },
        pt: 1.5,
        pb: "calc(12px + env(safe-area-inset-bottom))",
        alignItems: "center",
        gap: 2,
        bgcolor: "background.paper",
        borderTop: 1,
        borderColor: "divider",
      }}
    >
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography variant="body2" noWrap sx={{ color: "text.secondary" }}>
          {product.name}
        </Typography>
        <Typography sx={{ fontWeight: 700 }}>
          {formatPrice(product.price)}
        </Typography>
      </Box>
      <Button
        variant="contained"
        size="large"
        disabled={product.stock <= 0}
        onClick={onAdd}
        sx={{ flexShrink: 0 }}
      >
        {product.stock <= 0
          ? "Sold out"
          : qty > 1
            ? `Add ${qty} to cart`
            : "Add to cart"}
      </Button>
    </Box>
  );
}
