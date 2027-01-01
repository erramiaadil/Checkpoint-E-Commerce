import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { Alert, Box, Button, Container, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";
import OrderActions from "../components/OrderActions";
import OrderProgress from "../components/OrderProgress";
import OrderStatus from "../components/OrderStatus";
import OrderTotals from "../components/OrderTotals";
import ProductThumb from "../components/ProductThumb";
import { useAuth } from "../context/AuthContext";
import usePageTitle from "../hooks/usePageTitle";
import {
  formatDate,
  formatPrice,
  getErrorMessage,
  shortId,
} from "../utils/format";
import { isStaff } from "../utils/roles";

const PAYMENT_LABELS = { Stripe: "Credit or debit card", PayPal: "PayPal" };

const Detail = ({ title, children }) => (
  <Box sx={{ overflowWrap: "anywhere" }}>
    <Typography component="h2" sx={{ mb: 0.5, fontWeight: 700 }}>
      {title}
    </Typography>
    {children}
  </Box>
);

export default function OrderDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { state } = useLocation();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");

  const fromShop = isStaff(user);
  const backTo = fromShop ? "/admin" : "/profile";
  usePageTitle(order ? `Order ${shortId(order._id)}` : "Order");

  useEffect(() => {
    axiosClient
      .get(`/orders/${id}`)
      .then(({ data }) => setOrder(data))
      .catch((err) =>
        setError(getErrorMessage(err, "We couldn't load this order.")),
      );
  }, [id]);

  if (error) {
    return (
      <EmptyState
        title="We can't show this order"
        text={error}
        actionLabel={fromShop ? "Back to dashboard" : "Back to my orders"}
        actionTo={backTo}
      />
    );
  }
  if (!order) return <Loader />;

  const { address, city, postalCode, country } = order.shippingAddress;

  return (
    <Container maxWidth="lg" sx={{ pt: { xs: 2, md: 4 } }}>
      <Button component={Link} to={backTo} startIcon={<ArrowBackIcon />}>
        {fromShop ? "Dashboard" : "My orders"}
      </Button>

      {state?.placed && (
        <Alert severity="success" sx={{ mt: 2 }}>
          Thank you, {user.name}. Your order has been placed.
        </Alert>
      )}
      {actionError && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {actionError}
        </Alert>
      )}

      <Box
        sx={{
          mt: 2,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        <Box>
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 1.5,
            }}
          >
            <Typography variant="h2" component="h1">
              Order {shortId(order._id)}
            </Typography>
            <OrderStatus status={order.status} />
          </Box>
          <Typography sx={{ mt: 0.5, color: "text.secondary" }}>
            Placed {formatDate(order.createdAt)}
          </Typography>
        </Box>
        {fromShop && (
          <OrderActions
            order={order}
            onUpdated={setOrder}
            onError={setActionError}
          />
        )}
      </Box>

      <Box sx={{ mt: 4 }}>
        <OrderProgress order={order} />
      </Box>

      <Box
        sx={{
          mt: 4,
          display: "grid",
          gridTemplateColumns: { md: "minmax(0, 1fr) 360px" },
          gap: { xs: 3, md: 7 },
          alignItems: "start",
        }}
      >
        <Box component="ul" sx={{ m: 0, p: 0, borderTop: 1, borderColor: "divider" }}>
          {order.orderItems.map((item) => (
            <Box
              component="li"
              key={item._id}
              sx={{
                display: "flex",
                gap: 2,
                py: 2.5,
                borderBottom: 1,
                borderColor: "divider",
              }}
            >
              <ProductThumb src={item.image} />
              <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Typography
                  component={Link}
                  to={`/product/${item.product}`}
                  sx={{
                    color: "inherit",
                    fontWeight: 600,
                    textDecoration: "none",
                    "&:hover": { textDecoration: "underline" },
                  }}
                >
                  {item.name}
                </Typography>
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  {item.qty} × {formatPrice(item.price)}
                </Typography>
              </Box>
              <Typography sx={{ fontWeight: 700 }}>
                {formatPrice(item.qty * item.price)}
              </Typography>
            </Box>
          ))}
        </Box>

        <Box
          sx={{
            p: 3,
            display: "grid",
            gap: 3,
            bgcolor: "surface.main",
            borderRadius: 2,
          }}
        >
          <OrderTotals
            subtotal={order.itemsPrice}
            shipping={order.shippingPrice}
            total={order.totalPrice}
          />
          <Detail title="Ship to">
            <Typography>{order.user?.name || "Deleted customer"}</Typography>
            <Typography>{address}</Typography>
            <Typography>
              {city}, {postalCode}
            </Typography>
            <Typography>{country}</Typography>
          </Detail>
          <Detail title="Contact">
            <Typography>{order.user?.email}</Typography>
          </Detail>
          <Detail title="Payment">
            <Typography>
              {PAYMENT_LABELS[order.paymentMethod] || order.paymentMethod}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {order.isPaid ? "Paid" : "Simulated, no charge made"}
            </Typography>
          </Detail>
        </Box>
      </Box>
    </Container>
  );
}
