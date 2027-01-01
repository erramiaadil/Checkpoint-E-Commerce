import StarIcon from "@mui/icons-material/Star";
import { Box, Button, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { litFrame, litTrigger } from "../styles/litPhoto";
import { formatPrice } from "../utils/format";
import { imageSrc } from "../utils/image";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const soldOut = product.stock <= 0;

  return (
    <Box
      component="article"
      sx={{ display: "flex", flexDirection: "column", minWidth: 0 }}
    >
      <Box
        component={Link}
        to={`/product/${product._id}`}
        sx={{
          color: "inherit",
          textDecoration: "none",
          flexGrow: 1,
          ...litTrigger,
          "&:hover h3": { textDecoration: "underline" },
        }}
      >
        <Box className="lit-frame" sx={{ ...litFrame, aspectRatio: "1 / 1" }}>
          <Box
            component="img"
            src={imageSrc(product.image)}
            alt=""
            loading="lazy"
            sx={{ opacity: soldOut ? 0.5 : 1 }}
          />
        </Box>
        <Typography
          variant="body2"
          sx={{ mt: 1.5, color: "text.secondary" }}
        >
          {product.category}
        </Typography>
        <Typography
          component="h3"
          sx={{
            mt: 0.25,
            fontWeight: 600,
            lineHeight: 1.35,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {product.name}
        </Typography>
      </Box>

      <Box
        sx={{
          mt: 1,
          mb: 1.5,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          columnGap: 1,
        }}
      >
        <Typography sx={{ fontSize: "1.0625rem", fontWeight: 700 }}>
          {formatPrice(product.price)}
        </Typography>
        {product.numReviews > 0 && (
          <Typography
            variant="body2"
            aria-label={`Rated ${product.rating} out of 5 from ${product.numReviews} reviews`}
            sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
          >
            <StarIcon sx={{ fontSize: 16, color: "star.main" }} />
            {product.rating.toFixed(1)}
            <Box component="span" sx={{ color: "text.secondary" }}>
              ({product.numReviews})
            </Box>
          </Typography>
        )}
      </Box>

      <Button
        fullWidth
        variant="outlined"
        disabled={soldOut}
        aria-label={`${soldOut ? "Sold out" : "Add to cart"}: ${product.name}`}
        onClick={() => addToCart(product, 1)}
      >
        {soldOut ? "Sold out" : "Add to cart"}
      </Button>
    </Box>
  );
}
