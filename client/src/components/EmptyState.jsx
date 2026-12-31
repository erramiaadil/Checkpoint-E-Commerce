import { Box, Button, Typography } from "@mui/material";
import { Link } from "react-router-dom";

export default function EmptyState({ title, text, actionLabel, actionTo }) {
  return (
    <Box sx={{ py: { xs: 7, md: 11 }, px: 2, textAlign: "center" }}>
      <Typography variant="h2" component="h1">
        {title}
      </Typography>
      <Typography
        sx={{ mt: 1.5, mx: "auto", maxWidth: 440, color: "text.secondary" }}
      >
        {text}
      </Typography>
      {actionLabel && (
        <Button
          component={Link}
          to={actionTo}
          variant="contained"
          size="large"
          sx={{ mt: 3 }}
        >
          {actionLabel}
        </Button>
      )}
    </Box>
  );
}
