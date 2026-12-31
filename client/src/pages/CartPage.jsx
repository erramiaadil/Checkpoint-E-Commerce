import { Box, Button, Container, Typography } from "@mui/material";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import CartLine from "../components/CartLine";
import EmptyState from "../components/EmptyState";
import OrderTotals from "../components/OrderTotals";
import { useCart } from "../context/CartContext";
import usePageTitle from "../hooks/usePageTitle";
import { plural } from "../utils/format";

export default function CartPage() {
  const { cart, totalItems, totalPrice, refreshPrices } = useCart();
  usePageTitle("Cart");

  useEffect(() => {
    refreshPrices();
  }, [refreshPrices]);

  if (cart.length === 0) {
    return (
      <EmptyState
        title="Your cart is empty"
        text="Items you add will stay here until you're ready to check out."
        actionLabel="Browse products"
        actionTo="/?category=All"
      />
    );
  }

  return (
    <Container maxWidth="lg" sx={{ pt: { xs: 3, md: 5 } }}>
      <Typography variant="h2" component="h1">
        Your cart
      </Typography>
      <Typography sx={{ mt: 0.5, color: "text.secondary" }}>
        {plural(totalItems, "item")}
      </Typography>

      <Box
        sx={{
          mt: 2,
          display: "grid",
          gridTemplateColumns: { md: "minmax(0, 1fr) 360px" },
          gap: { xs: 3, md: 7 },
          alignItems: "start",
        }}
      >
        <Box component="ul" sx={{ m: 0, p: 0 }}>
          {cart.map((item) => (
            <CartLine key={item._id} item={item} />
          ))}
        </Box>

        <Box
          component="section"
          aria-label="Order summary"
          sx={{
            position: { md: "sticky" },
            top: 150,
            p: 3,
            bgcolor: "surface.main",
            borderRadius: 2,
          }}
        >
          <Typography variant="h3" component="h2" sx={{ mb: 2 }}>
            Order summary
          </Typography>
          <OrderTotals subtotal={totalPrice} total={totalPrice} />
          <Button
            component={Link}
            to="/checkout"
            variant="contained"
            size="large"
            fullWidth
            sx={{ mt: 3 }}
          >
            Checkout
          </Button>
          <Button
            component={Link}
            to="/?category=All"
            fullWidth
            sx={{ mt: 1 }}
          >
            Continue shopping
          </Button>
        </Box>
      </Box>
    </Container>
  );
}
