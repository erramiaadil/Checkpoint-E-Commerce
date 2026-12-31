import {
  Alert,
  Box,
  Button,
  Container,
  Typography,
} from "@mui/material";
import { Link, useSearchParams } from "react-router-dom";
import CustomerReviews from "../components/CustomerReviews";
import Hero from "../components/Hero";
import ProductGrid from "../components/ProductGrid";
import ProductListing from "../components/ProductListing";
import Promises from "../components/Promises";
import useApi from "../hooks/useApi";
import usePageTitle from "../hooks/usePageTitle";
import { litFrame, litTrigger } from "../styles/litPhoto";
import { plural } from "../utils/format";
import { imageSrc } from "../utils/image";

function CategoryTiles({ categories }) {
  return (
    <Box component="section" sx={{ mt: { xs: 6, md: 9 } }}>
      <Typography variant="h2" sx={{ mb: 3 }}>
        Shop by category
      </Typography>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "repeat(2, minmax(0, 1fr))",
            md: `repeat(${categories.length}, minmax(0, 1fr))`,
          },
          gap: { xs: 2, md: 3 },
        }}
      >
        {categories.map(({ name, count, image }) => (
          <Box
            key={name}
            component={Link}
            to={`/?category=${encodeURIComponent(name)}`}
            sx={{
              color: "inherit",
              textDecoration: "none",
              "&:hover .label": { textDecoration: "underline" },
              ...litTrigger,
            }}
          >
            <Box
              className="lit-frame"
              sx={{ ...litFrame, aspectRatio: "4 / 3" }}
            >
              <img src={imageSrc(image)} alt="" />
            </Box>
            <Typography className="label" sx={{ mt: 1.25, fontWeight: 600 }}>
              {name}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {plural(count, "product")}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

function ProductRow({ title, products, action }) {
  return (
    <Box component="section" sx={{ mt: { xs: 6, md: 9 } }}>
      <Box
        sx={{
          mb: 3,
          display: "flex",
          alignItems: "baseline",
          justifyContent: "space-between",
        }}
      >
        <Typography variant="h2">{title}</Typography>
        {action}
      </Box>
      <ProductGrid products={products} fourInARow />
    </Box>
  );
}

function Landing() {
  const { data, error, reload } = useApi(
    "/products/home",
    {},
    "We couldn't load the products.",
  );

  if (error) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" onClick={reload}>
            Try again
          </Button>
        }
      >
        {error}
      </Alert>
    );
  }
  if (!data) return <ProductGrid loading />;

  const { featured, categories, bestSellers, newArrivals, reviews } = data;
  return (
    <>
      {featured && <Hero product={featured} />}
      <Promises />
      {categories.length > 1 && (
        <CategoryTiles categories={categories} />
      )}
      {bestSellers.length > 1 && (
        <ProductRow title="Best sellers" products={bestSellers} />
      )}
      <ProductRow
        title="New arrivals"
        products={newArrivals}
        action={
          <Button component={Link} to="/?category=All">
            View all
          </Button>
        }
      />
      {reviews.length > 0 && <CustomerReviews reviews={reviews} />}
    </>
  );
}

export default function HomePage() {
  const [searchParams] = useSearchParams();
  const keyword = searchParams.get("keyword") || "";
  const category = searchParams.get("category") || "";

  usePageTitle(
    keyword ? `Search: ${keyword}` : category === "All" ? "All products" : category,
  );

  return (
    <Container maxWidth="xl" sx={{ pt: { xs: 2, md: 4 } }}>
      {keyword || category ? <ProductListing /> : <Landing />}
    </Container>
  );
}
