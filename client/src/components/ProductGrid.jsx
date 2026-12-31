import { Box, Skeleton } from "@mui/material";
import ProductCard from "./ProductCard";

export default function ProductGrid({
  products,
  loading = false,
  besideSidebar = false,
  fourInARow = false,
}) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "repeat(2, minmax(0, 1fr))",
          md: `repeat(${fourInARow ? 4 : besideSidebar ? 2 : 3}, minmax(0, 1fr))`,
          lg: `repeat(${besideSidebar ? 3 : 4}, minmax(0, 1fr))`,
        },
        columnGap: { xs: 2, md: 3 },
        rowGap: { xs: 4, md: 5 },
      }}
    >
      {loading
        ? Array.from({ length: 8 }, (_, i) => (
            <Box key={i}>
              <Skeleton
                variant="rounded"
                sx={{ width: "100%", height: "auto", aspectRatio: "1 / 1" }}
              />
              <Skeleton sx={{ mt: 1.5, width: "40%" }} />
              <Skeleton sx={{ width: "85%" }} />
              <Skeleton sx={{ width: "30%" }} />
            </Box>
          ))
        : products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
    </Box>
  );
}
