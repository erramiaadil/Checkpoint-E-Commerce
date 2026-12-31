import CloseIcon from "@mui/icons-material/Close";
import { Box, Button, Drawer, IconButton, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../utils/format";
import CartLine from "./CartLine";

export default function CartDrawer() {
  const { cart, totalItems, totalPrice, drawerOpen, setDrawerOpen } = useCart();
  const close = () => setDrawerOpen(false);

  return (
    <Drawer
      anchor="right"
      open={drawerOpen}
      onClose={close}
      slotProps={{
        paper: {
          "aria-label": "Shopping cart",
          sx: { width: "min(440px, 100vw)" },
        },
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          px: 3,
          py: 2,
          borderBottom: 1,
          borderColor: "divider",
        }}
      >
        <Typography variant="h3" component="h2">
          Your cart ({totalItems})
        </Typography>
        <IconButton aria-label="Close cart" edge="end" onClick={close}>
          <CloseIcon />
        </IconButton>
      </Box>

      <Box
        component="ul"
        sx={{ flexGrow: 1, overflowY: "auto", m: 0, px: 3, py: 0 }}
      >
        {cart.map((item) => (
          <CartLine
            key={item._id}
            item={item}
            thumbSize={72}
            onNavigate={close}
          />
        ))}
        {cart.length === 0 && (
          <Typography sx={{ py: 5, color: "text.secondary" }}>
            Your cart is empty.
          </Typography>
        )}
      </Box>

      {cart.length > 0 && (
        <Box sx={{ p: 3, borderTop: 1, borderColor: "divider" }}>
          <Box
            sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}
          >
            <Typography sx={{ fontWeight: 700 }}>Subtotal</Typography>
            <Typography sx={{ fontWeight: 700 }}>
              {formatPrice(totalPrice)}
            </Typography>
          </Box>
          <Button
            component={Link}
            to="/checkout"
            onClick={close}
            variant="contained"
            size="large"
            fullWidth
          >
            Checkout
          </Button>
          <Button
            component={Link}
            to="/cart"
            onClick={close}
            fullWidth
            sx={{ mt: 1 }}
          >
            View cart
          </Button>
        </Box>
      )}
    </Drawer>
  );
}
