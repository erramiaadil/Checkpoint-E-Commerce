import {
  Alert,
  Box,
  Button,
  Container,
  FormControlLabel,
  Radio,
  RadioGroup,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import EmptyState from "../components/EmptyState";
import OrderTotals from "../components/OrderTotals";
import ProductThumb from "../components/ProductThumb";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import usePageTitle from "../hooks/usePageTitle";
import { formatPrice, getErrorMessage } from "../utils/format";

const ADDRESS_FIELDS = [
  { name: "address", label: "Street address", autoComplete: "street-address", wide: true },
  { name: "city", label: "City", autoComplete: "address-level2" },
  { name: "postalCode", label: "Postal code", autoComplete: "postal-code" },
  { name: "country", label: "Country", autoComplete: "country-name", wide: true },
];

const PAYMENT_METHODS = [
  { value: "Stripe", label: "Credit or debit card" },
  { value: "PayPal", label: "PayPal" },
];

const Section = ({ title, children }) => (
  <Box component="section" sx={{ mt: 4 }}>
    <Typography variant="h3" component="h2" sx={{ mb: 2 }}>
      {title}
    </Typography>
    {children}
  </Box>
);

export default function CheckoutPage() {
  const [shipping, setShipping] = useState({
    address: "",
    city: "",
    postalCode: "",
    country: "",
  });
  const [missing, setMissing] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("Stripe");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const { user } = useAuth();
  const { cart, totalPrice, clearCart, refreshPrices } = useCart();
  const navigate = useNavigate();
  usePageTitle("Checkout");

  // Show what the order will really cost, even if the cart is days old
  useEffect(() => {
    refreshPrices();
  }, [refreshPrices]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const empty = ADDRESS_FIELDS.map((f) => f.name).filter(
      (name) => !shipping[name].trim(),
    );
    setMissing(empty);
    if (empty.length > 0) {
      e.currentTarget.elements[empty[0]].focus();
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await axiosClient.post("/orders", {
        // The server looks up names and prices itself
        orderItems: cart.map(({ _id, qty }) => ({ _id, qty })),
        shippingAddress: shipping,
        paymentMethod,
      });
      navigate(`/order/${data._id}`, { replace: true, state: { placed: true } });
      clearCart();
    } catch (err) {
      setError(
        getErrorMessage(err, "We couldn't place your order. Please try again."),
      );
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <EmptyState
        title="Your cart is empty"
        text="Add something to your cart before checking out."
        actionLabel="Browse products"
        actionTo="/?category=All"
      />
    );
  }

  return (
    <Container maxWidth="lg" sx={{ pt: { xs: 3, md: 5 } }}>
      <Typography variant="h2" component="h1">
        Checkout
      </Typography>

      <Box
        component="form"
        noValidate
        onSubmit={handleSubmit}
        sx={{
          display: "grid",
          gridTemplateColumns: { md: "minmax(0, 1fr) 400px" },
          columnGap: 8,
          alignItems: "start",
        }}
      >
        <Box>
          <Section title="Contact">
            <Typography>{user.name}</Typography>
            <Typography
              sx={{ color: "text.secondary", overflowWrap: "anywhere" }}
            >
              {user.email}
            </Typography>
          </Section>

          <Section title="Shipping address">
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { sm: "1fr 1fr" },
                gap: 2,
              }}
            >
              {ADDRESS_FIELDS.map(({ name, label, autoComplete, wide }) => (
                <TextField
                  key={name}
                  name={name}
                  label={label}
                  autoComplete={autoComplete}
                  required
                  value={shipping[name]}
                  error={missing.includes(name)}
                  helperText={
                    missing.includes(name)
                      ? `Enter your ${label.toLowerCase()}`
                      : undefined
                  }
                  onChange={(e) => {
                    setShipping({ ...shipping, [name]: e.target.value });
                    setMissing(missing.filter((field) => field !== name));
                  }}
                  sx={{ gridColumn: { sm: wide ? "1 / -1" : "auto" } }}
                />
              ))}
            </Box>
          </Section>

          <Section title="Payment">
            <RadioGroup
              aria-label="Payment method"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              sx={{ gap: 1.5 }}
            >
              {PAYMENT_METHODS.map(({ value, label }) => (
                <FormControlLabel
                  key={value}
                  value={value}
                  control={<Radio />}
                  label={label}
                  sx={{
                    m: 0,
                    px: 1,
                    py: 0.75,
                    border: 1,
                    borderRadius: 1,
                    borderColor:
                      paymentMethod === value ? "primary.main" : "outline.main",
                  }}
                />
              ))}
            </RadioGroup>
            <Alert severity="info" sx={{ mt: 2 }}>
              Demo store: payment is simulated and you will not be charged.
            </Alert>
          </Section>
        </Box>

        <Box
          component="section"
          aria-label="Order summary"
          sx={{
            mt: 4,
            p: 3,
            position: { md: "sticky" },
            top: 150,
            bgcolor: "surface.main",
            borderRadius: 2,
          }}
        >
          <Typography variant="h3" component="h2" sx={{ mb: 2 }}>
            Order summary
          </Typography>
          <Box sx={{ display: "grid", gap: 2, mb: 3 }}>
            {cart.map((item) => (
              <Box
                key={item._id}
                sx={{ display: "flex", alignItems: "center", gap: 2 }}
              >
                <ProductThumb src={item.image} size={56} />
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 600, lineHeight: 1.35 }}>
                    {item.name}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "text.secondary" }}>
                    Qty {item.qty}
                  </Typography>
                </Box>
                <Typography>{formatPrice(item.price * item.qty)}</Typography>
              </Box>
            ))}
          </Box>
          <OrderTotals subtotal={totalPrice} total={totalPrice} />
          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}
          <Button
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            loading={submitting}
            sx={{ mt: 3 }}
          >
            Place order
          </Button>
        </Box>
      </Box>
    </Container>
  );
}
