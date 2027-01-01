import {
  Alert,
  Box,
  Button,
  Card,
  Container,
  Typography,
} from "@mui/material";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import Loader from "../components/Loader";
import OrderStatus from "../components/OrderStatus";
import ProductThumb from "../components/ProductThumb";
import { useAuth } from "../context/AuthContext";
import usePageTitle from "../hooks/usePageTitle";
import {
  formatDate,
  formatPrice,
  getErrorMessage,
  plural,
  shortId,
} from "../utils/format";
import AccountForm from "../components/AccountForm";
import { isStaff } from "../utils/roles";

const MAX_THUMBS = 4;

function OrderCard({ order }) {
  const hidden = order.orderItems.length - MAX_THUMBS;

  return (
    <Card component="li" sx={{ listStyle: "none" }}>
      <Box
        sx={{
          px: { xs: 2, sm: 3 },
          py: 2,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.5,
          bgcolor: "surface.main",
        }}
      >
        <Box>
          <Typography sx={{ fontWeight: 700 }}>
            Order {shortId(order._id)}
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {formatDate(order.createdAt)}, {plural(order.itemCount, "item")}
          </Typography>
        </Box>
        <OrderStatus status={order.status} />
      </Box>
      <Box
        sx={{
          px: { xs: 2, sm: 3 },
          py: 2,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 2,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexGrow: 1 }}>
          {order.orderItems.slice(0, MAX_THUMBS).map((item) => (
            <ProductThumb
              key={item._id}
              src={item.image}
              alt={item.name}
              size={56}
            />
          ))}
          {hidden > 0 && (
            <Typography sx={{ color: "text.secondary" }}>+{hidden}</Typography>
          )}
        </Box>
        <Typography sx={{ fontWeight: 700 }}>
          {formatPrice(order.totalPrice)}
        </Typography>
        <Button
          component={Link}
          to={`/order/${order._id}`}
          variant="outlined"
          aria-label={`View order ${shortId(order._id)}`}
        >
          View order
        </Button>
      </Box>
    </Card>
  );
}

export default function ProfilePage() {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");
  usePageTitle("My account");

  useEffect(() => {
    axiosClient
      .get("/orders/myorders")
      .then(({ data }) => setOrders(data))
      .catch((err) =>
        setError(getErrorMessage(err, "We couldn't load your orders.")),
      );
  }, []);

  return (
    <Container maxWidth="lg" sx={{ pt: { xs: 3, md: 5 } }}>
      <Typography variant="h2" component="h1">
        My account
      </Typography>

      <Box
        sx={{
          mt: 4,
          display: "grid",
          gridTemplateColumns: { md: "260px minmax(0, 1fr)" },
          gap: { xs: 4, md: 7 },
          alignItems: "start",
        }}
      >
        <Box component="section">
          <Typography variant="h3" component="h2" sx={{ mb: 1.5 }}>
            Your details
          </Typography>
          <Typography>{user.name}</Typography>
          <Typography
            sx={{ color: "text.secondary", overflowWrap: "anywhere" }}
          >
            {user.email}
          </Typography>
          {editing ? (
            <AccountForm onClose={() => setEditing(false)} />
          ) : (
            <Box sx={{ mt: 2, display: "flex", flexWrap: "wrap", gap: 1 }}>
              <Button variant="outlined" onClick={() => setEditing(true)}>
                Edit details
              </Button>
              {isStaff(user) && (
                <Button component={Link} to="/admin" variant="outlined">
                  Dashboard
                </Button>
              )}
            </Box>
          )}
        </Box>

        <Box component="section">
          <Typography variant="h3" component="h2" sx={{ mb: 1.5 }}>
            Orders
          </Typography>
          {error && <Alert severity="error">{error}</Alert>}
          {!error && !orders && <Loader />}
          {orders?.length === 0 && (
            <Box sx={{ p: 4, bgcolor: "surface.main", borderRadius: 2 }}>
              <Typography>
                You haven't placed any orders yet. When you do, you can follow
                them here.
              </Typography>
              <Button
                component={Link}
                to="/?category=All"
                variant="contained"
                sx={{ mt: 2 }}
              >
                Browse products
              </Button>
            </Box>
          )}
          {orders?.length > 0 && (
            <Box component="ul" sx={{ m: 0, p: 0, display: "grid", gap: 2 }}>
              {orders.map((order) => (
                <OrderCard key={order._id} order={order} />
              ))}
            </Box>
          )}
        </Box>
      </Box>
    </Container>
  );
}
