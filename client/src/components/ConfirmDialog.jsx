import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";

export default function ConfirmDialog({
  title,
  text,
  confirmLabel,
  confirmColor = "error",
  working,
  onConfirm,
  onClose,
}) {
  return (
    <Dialog open onClose={() => !working && onClose()}>
      <DialogTitle sx={{ fontWeight: 700 }}>{title}</DialogTitle>
      <DialogContent>
        <Typography>{text}</Typography>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button disabled={working} onClick={onClose}>
          Cancel
        </Button>
        <Button
          variant="contained"
          color={confirmColor}
          loading={working}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
