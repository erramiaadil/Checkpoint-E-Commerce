import { Alert, Box, Button, Rating, TextField, Typography } from "@mui/material";
import { useState } from "react";
import axiosClient from "../api/axiosClient";
import { getErrorMessage } from "../utils/format";

const MAX_LENGTH = 1000;
const LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

// Writes a new review, or edits the one passed in
export default function ReviewForm({ productId, review, onSaved, onCancel }) {
  const [rating, setRating] = useState(review?.rating ?? null);
  const [hovered, setHovered] = useState(-1);
  const [comment, setComment] = useState(review?.comment ?? "");
  const [showErrors, setShowErrors] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setShowErrors(true);
    if (!rating || !comment.trim()) return;

    setSaving(true);
    setError("");
    try {
      const path = `/products/${productId}/reviews`;
      const body = { rating, comment };
      if (review) await axiosClient.put(`${path}/${review._id}`, body);
      else await axiosClient.post(path, body);
      await onSaved();
    } catch (err) {
      setError(getErrorMessage(err, "We couldn't save your review. Try again."));
      setSaving(false);
    }
  };

  return (
    <Box
      component="form"
      noValidate
      onSubmit={handleSubmit}
      sx={{ display: "grid", gap: 2 }}
    >
      <Typography variant="h3">
        {review ? "Edit your review" : "Write a review"}
      </Typography>
      {error && <Alert severity="error">{error}</Alert>}

      <Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Rating
            name="review-rating"
            aria-label="Your rating"
            size="large"
            value={rating}
            onChange={(e, value) => setRating(value)}
            onChangeActive={(e, value) => setHovered(value)}
          />
          <Typography aria-hidden="true" sx={{ color: "text.secondary" }}>
            {LABELS[hovered > 0 ? hovered : (rating ?? 0)]}
          </Typography>
        </Box>
        {showErrors && !rating && (
          <Typography
            role="alert"
            variant="body2"
            sx={{ mt: 0.5, color: "error.main" }}
          >
            Choose a rating
          </Typography>
        )}
      </Box>

      <TextField
        label="Your comment"
        placeholder="What did you like or dislike?"
        multiline
        minRows={4}
        maxRows={12}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        error={showErrors && !comment.trim()}
        helperText={
          showErrors && !comment.trim()
            ? "Write a comment"
            : `${comment.length} / ${MAX_LENGTH}`
        }
        slotProps={{ htmlInput: { maxLength: MAX_LENGTH } }}
      />

      <Box sx={{ display: "flex", gap: 1 }}>
        <Button type="submit" variant="contained" loading={saving}>
          {review ? "Save changes" : "Post review"}
        </Button>
        {onCancel && (
          <Button disabled={saving} onClick={onCancel}>
            Cancel
          </Button>
        )}
      </Box>
    </Box>
  );
}
