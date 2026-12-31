import CheckIcon from "@mui/icons-material/Check";
import { Box, Typography } from "@mui/material";
import { formatDate } from "../utils/format";

// Where an order is on its way to the customer
export default function OrderProgress({ order }) {
  if (order.status === "cancelled") {
    return (
      <Typography sx={{ p: 2.5, bgcolor: "surface.main", borderRadius: 2 }}>
        This order was cancelled
        {order.cancelledAt && ` on ${formatDate(order.cancelledAt)}`} and won't
        be sent.
      </Typography>
    );
  }

  const delivered = order.status === "delivered";
  const steps = [
    { label: "Order placed", done: true, date: order.createdAt },
    {
      label: "Shipped",
      done: delivered || order.status === "shipped",
      date: order.shippedAt,
    },
    { label: "Delivered", done: delivered, date: order.deliveredAt },
  ];

  return (
    <Box
      component="ol"
      aria-label="Order progress"
      sx={{
        m: 0,
        p: 0,
        display: "grid",
        gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
        listStyle: "none",
      }}
    >
      {steps.map(({ label, done, date }, i) => (
        <Box
          component="li"
          key={label}
          sx={{
            position: "relative",
            pr: 1,
            // The line leading from the previous step to this one
            "&:not(:first-of-type)::before": {
              content: '""',
              position: "absolute",
              top: 11,
              right: "100%",
              width: "calc(100% - 24px)",
              height: 2,
              bgcolor: done ? "primary.main" : "divider",
            },
          }}
        >
          <Box
            sx={{
              width: 24,
              height: 24,
              display: "grid",
              placeItems: "center",
              fontSize: "0.75rem",
              fontWeight: 700,
              borderRadius: "50%",
              border: 2,
              borderColor: done ? "primary.main" : "outline.main",
              bgcolor: done ? "primary.main" : "transparent",
              color: done ? "primary.contrastText" : "text.secondary",
            }}
          >
            {done ? <CheckIcon sx={{ fontSize: 16 }} /> : i + 1}
          </Box>
          <Typography
            sx={{
              mt: 1,
              fontWeight: done ? 700 : 400,
              color: done ? "text.primary" : "text.secondary",
            }}
          >
            {label}
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {done ? date && formatDate(date) : "Not yet"}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}
