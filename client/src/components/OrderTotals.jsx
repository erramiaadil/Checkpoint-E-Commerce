import { Box, Divider, Typography } from "@mui/material";
import { formatPrice } from "../utils/format";

const Row = ({ label, children, strong }) => (
  <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}>
    <Typography
      sx={strong ? { fontWeight: 700 } : { color: "text.secondary" }}
    >
      {label}
    </Typography>
    <Typography sx={{ fontWeight: strong ? 700 : 500 }}>{children}</Typography>
  </Box>
);

export default function OrderTotals({ subtotal, shipping = 0, total }) {
  return (
    <Box sx={{ display: "grid", gap: 1 }}>
      <Row label="Subtotal">{formatPrice(subtotal)}</Row>
      <Row label="Shipping">{shipping ? formatPrice(shipping) : "Free"}</Row>
      <Divider sx={{ my: 1 }} />
      <Row label="Total" strong>
        {formatPrice(total)}
      </Row>
    </Box>
  );
}
