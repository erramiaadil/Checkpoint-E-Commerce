import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";
import { useState } from "react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage, shortId } from "../utils/format";
import { isAdmin } from "../utils/roles";

const NEXT_STEP = { processing: "shipped", shipped: "delivered" };

// Buttons that move an order to its next step, or let an admin cancel it
export default function OrderActions({ order, size, onUpdated, onError }) {
  const { user } = useAuth();
  const [saving, setSaving] = useState("");
  const [confirming, setConfirming] = useState(false);

  const next = NEXT_STEP[order.status];
  if (!next) return null; // Delivered and cancelled orders are finished

  const moveTo = async (status) => {
    onError("");
    setSaving(status);
    try {
      const { data } = await axiosClient.put(`/orders/${order._id}/status`, {
        status,
      });
      // The response has no customer details, so keep the ones already loaded
      onUpdated({ ...data, user: order.user });
    } catch (err) {
      onError(getErrorMessage(err, "We couldn't update this order."));
    } finally {
      setSaving("");
      setConfirming(false);
    }
  };

  return (
    <Box sx={{ display: "inline-flex", gap: 1 }}>
      {order.status === "processing" && isAdmin(user) && (
        <Button
          size={size}
          color="error"
          disabled={Boolean(saving)}
          aria-label={`Cancel order ${shortId(order._id)}`}
          onClick={() => setConfirming(true)}
        >
          Cancel order
        </Button>
      )}
      <Button
        size={size}
        variant="outlined"
        loading={saving === next}
        disabled={Boolean(saving)}
        aria-label={`Mark ${next}: order ${shortId(order._id)}`}
        onClick={() => moveTo(next)}
      >
        Mark {next}
      </Button>

      {confirming && (
        <Dialog open onClose={() => !saving && setConfirming(false)}>
          <DialogTitle sx={{ fontWeight: 700 }}>
            Cancel order {shortId(order._id)}?
          </DialogTitle>
          <DialogContent>
            <Typography>
              Its items go back into stock and the customer will see it as
              cancelled. This can't be undone.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button disabled={Boolean(saving)} onClick={() => setConfirming(false)}>
              Keep order
            </Button>
            <Button
              variant="contained"
              color="error"
              loading={saving === "cancelled"}
              onClick={() => moveTo("cancelled")}
            >
              Cancel order
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
}
