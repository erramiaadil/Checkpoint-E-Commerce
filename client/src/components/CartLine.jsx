import { Box, Button, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../utils/format";
import ProductThumb from "./ProductThumb";
import QuantityInput from "./QuantityInput";

export default function CartLine({ item, thumbSize = 88, onNavigate }) {
  const { removeFromCart, updateQty } = useCart();

  return (
    <Box
      component="li"
      sx={{
        display: "flex",
        gap: 2,
        py: 2.5,
        borderBottom: 1,
        borderColor: "divider",
      }}
    >
      <ProductThumb src={item.image} size={thumbSize} />
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}>
          <Typography
            component={Link}
            to={`/product/${item._id}`}
            onClick={onNavigate}
            sx={{
              color: "inherit",
              fontWeight: 600,
              lineHeight: 1.35,
              textDecoration: "none",
              "&:hover": { textDecoration: "underline" },
            }}
          >
            {item.name}
          </Typography>
          <Typography sx={{ fontWeight: 700 }}>
            {formatPrice(item.lineTotal)}
          </Typography>
        </Box>
        {item.qty > 1 && (
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {formatPrice(item.price)} each
          </Typography>
        )}
        {item.stock <= 0 && (
          <Typography variant="body2" sx={{ color: "error.main", fontWeight: 600 }}>
            Sold out. Remove it to check out.
          </Typography>
        )}
        <Box sx={{ mt: 1.5, display: "flex", alignItems: "center", gap: 1 }}>
          <QuantityInput
            label={`Quantity of ${item.name}`}
            value={item.qty}
            max={item.stock}
            onChange={(qty) => updateQty(item._id, qty)}
          />
          <Button
            aria-label={`Remove ${item.name}`}
            onClick={() => removeFromCart(item._id)}
            sx={{ color: "text.secondary" }}
          >
            Remove
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
