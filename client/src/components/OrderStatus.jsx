import { Chip } from "@mui/material";

const STYLES = {
  processing: {
    label: "Processing",
    sx: { bgcolor: "var(--status-waiting)", color: "warning.main" },
  },
  shipped: {
    label: "Shipped",
    sx: { bgcolor: "var(--status-shipped)", color: "info.main" },
  },
  delivered: {
    label: "Delivered",
    sx: { bgcolor: "var(--status-done)", color: "success.main" },
  },
  cancelled: {
    label: "Cancelled",
    sx: { bgcolor: "divider", color: "text.primary" },
  },
};

export default function OrderStatus({ status }) {
  const { label, sx } = STYLES[status] ?? STYLES.processing;
  return <Chip size="small" label={label} sx={sx} />;
}
