import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import {
  Box,
  Breadcrumbs,
  Button,
  Container,
  Rating,
  Typography,
} from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import BuyBar from "../components/BuyBar";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";
import ProductGallery from "../components/ProductGallery";
import ProductGrid from "../components/ProductGrid";
import QuantityInput from "../components/QuantityInput";
import Reviews from "../components/Reviews";
import Specifications from "../components/Specifications";
import { LOW_STOCK_LIMIT } from "../constants";
import { useCart } from "../context/CartContext";
import useApi from "../hooks/useApi";
import usePageTitle from "../hooks/usePageTitle";
import { formatPrice, getErrorMessage, plural } from "../utils/format";

const crumbSx = {
  color: "text.secondary",
  textDecoration: "none",
  "&:hover": { textDecoration: "underline" },
};

function StockLabel({ stock }) {
  if (stock <= 0) {
    return (
      <Typography sx={{ color: "error.main", fontWeight: 600 }}>
        Sold out
      </Typography>
    );
  }
  const low = stock <= LOW_STOCK_LIMIT;
  return (
    <Typography
      sx={{ color: low ? "warning.main" : "success.main", fontWeight: 600 }}
    >
      {low ? `Only ${stock} left` : "In stock"}
    </Typography>
  );
}

function ProductDetails({ id }) {
  const { addToCart } = useCart();
  const { data: related } = useApi(`/products/${id}/related`);
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");
  const addButton = useRef(null);

  usePageTitle(product?.name);

  useEffect(() => {
    let active = true;
    axiosClient
      .get(`/products/${id}`)
      .then(({ data }) => active && setProduct(data))
      .catch(
        (err) =>
          active &&
          setError(getErrorMessage(err, "We couldn't load this product.")),
      );
    return () => {
      active = false;
    };
  }, [id]);

  // A review changes the average shown here
  const refreshRating = () => {
    axiosClient
      .get(`/products/${id}`)
      .then(({ data }) => setProduct(data))
      .catch(() => {}); // The review is saved; the old average can stay for now
  };

  if (error) {
    return (
      <EmptyState
        title="This product isn't available"
        text={error}
        actionLabel="Browse products"
        actionTo="/?category=All"
      />
    );
  }
  if (!product) return <Loader />;

  return (
    <Container maxWidth="xl" sx={{ pt: { xs: 2, md: 3 } }}>
      <Breadcrumbs sx={{ mb: { xs: 2, md: 3 }, fontSize: "0.9rem" }}>
        <Box component={Link} to="/" sx={crumbSx}>
          Home
        </Box>
        <Box
          component={Link}
          to={`/?category=${encodeURIComponent(product.category)}`}
          sx={crumbSx}
        >
          {product.category}
        </Box>
      </Breadcrumbs>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { md: "minmax(0, 7fr) minmax(0, 5fr)" },
          gap: { xs: 3, md: 7 },
          alignItems: "start",
        }}
      >
        <ProductGallery
          photos={[product.image, ...(product.images ?? [])]}
          name={product.name}
        />

        <Box sx={{ position: { md: "sticky" }, top: 150 }}>
          <Typography variant="h2" component="h1">
            {product.name}
          </Typography>
          {product.numReviews > 0 && (
            <Box sx={{ mt: 1.5, display: "flex", alignItems: "center", gap: 1 }}>
              <Rating
                value={product.rating}
                precision={0.1}
                size="small"
                readOnly
              />
              <Typography
                component="a"
                href="#reviews"
                variant="body2"
                sx={{ color: "inherit" }}
              >
                {product.rating.toFixed(1)} ({plural(product.numReviews, "review")})
              </Typography>
            </Box>
          )}
          <Typography sx={{ mt: 2, fontSize: "1.625rem", fontWeight: 700 }}>
            {formatPrice(product.price)}
          </Typography>
          <Typography sx={{ mt: 2, color: "text.secondary" }}>
            {product.description}
          </Typography>

          <Box sx={{ mt: 3 }}>
            <StockLabel stock={product.stock} />
          </Box>
          <Box sx={{ mt: 1.5, display: "flex", gap: 1.5 }}>
            {product.stock > 0 && (
              <QuantityInput
                label="Quantity"
                value={qty}
                max={product.stock}
                onChange={setQty}
              />
            )}
            <Button
              ref={addButton}
              variant="contained"
              size="large"
              disabled={product.stock <= 0}
              onClick={() => addToCart(product, qty)}
              sx={{ flexGrow: 1 }}
            >
              {product.stock > 0 ? "Add to cart" : "Sold out"}
            </Button>
          </Box>

          <Box
            sx={{
              mt: 4,
              pt: 3,
              display: "grid",
              gap: 1.5,
              borderTop: 1,
              borderColor: "divider",
            }}
          >
            <Box sx={{ display: "flex", gap: 1.5 }}>
              <LocalShippingOutlinedIcon />
              <Typography>Free shipping on every order</Typography>
            </Box>
            <Box sx={{ display: "flex", gap: 1.5 }}>
              <ReceiptLongOutlinedIcon />
              <Typography>Follow your order from your account</Typography>
            </Box>
          </Box>
        </Box>
      </Box>

      {product.specs?.length > 0 && <Specifications specs={product.specs} />}

      <Reviews productId={id} onChange={refreshRating} />

      {related?.length > 0 && (
        <Box component="section" sx={{ mt: { xs: 7, md: 11 } }}>
          <Typography variant="h2" sx={{ mb: 3 }}>
            You might also like
          </Typography>
          <ProductGrid products={related} fourInARow />
        </Box>
      )}

      <BuyBar
        product={product}
        qty={qty}
        buttonRef={addButton}
        onAdd={() => addToCart(product, qty)}
      />
    </Container>
  );
}

export default function ProductDetailsPage() {
  const { id } = useParams();
  // A new key resets quantity and data when moving between products
  return <ProductDetails key={id} id={id} />;
}
