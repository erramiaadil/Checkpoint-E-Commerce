import { Box, Rating, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import ProductThumb from "./ProductThumb";

export default function CustomerReviews({ reviews }) {
  return (
    <Box component="section" sx={{ mt: { xs: 6, md: 9 } }}>
      <Typography variant="h2" sx={{ mb: 3 }}>
        What customers say
      </Typography>
      <Box
        component="ul"
        sx={{
          m: 0,
          p: 0,
          display: "grid",
          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            md: "repeat(3, minmax(0, 1fr))",
          },
          gap: { xs: 2, md: 3 },
          listStyle: "none",
        }}
      >
        {reviews.map((review) => (
          <Box
            component="li"
            key={review._id}
            sx={{
              p: 3,
              display: "flex",
              flexDirection: "column",
              bgcolor: "surface.main",
              borderRadius: 2,
            }}
          >
            <Rating value={review.rating} size="small" readOnly />
            <Typography
              sx={{
                mt: 1.5,
                overflowWrap: "anywhere",
                // Long reviews are cut here; the product page shows them whole
                display: "-webkit-box",
                WebkitBoxOrient: "vertical",
                WebkitLineClamp: 4,
                overflow: "hidden",
              }}
            >
              {review.comment}
            </Typography>
            <Typography variant="body2" sx={{ mt: 1.5, color: "text.secondary" }}>
              {review.name}
              {review.verifiedPurchase && ", verified purchase"}
            </Typography>
            <Box
              component={Link}
              to={`/product/${review.product._id}`}
              sx={{
                mt: "auto",
                pt: 2.5,
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                color: "inherit",
                textDecoration: "none",
                "&:hover .label": { textDecoration: "underline" },
              }}
            >
              <ProductThumb src={review.product.image} size={48} />
              <Typography className="label" sx={{ fontWeight: 600 }}>
                {review.product.name}
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
