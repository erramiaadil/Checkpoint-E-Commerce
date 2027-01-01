import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Rating,
  Typography,
} from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import { formatDate, getErrorMessage, plural } from "../utils/format";
import ReviewForm from "./ReviewForm";
import { isAdmin } from "../utils/roles";

function Summary({ average, total, stars: ratings }) {
  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        <Typography sx={{ fontSize: "2.5rem", fontWeight: 700, lineHeight: 1 }}>
          {average.toFixed(1)}
        </Typography>
        <Box>
          <Rating value={average} precision={0.1} size="small" readOnly />
          <Typography variant="body2" sx={{ color: "text.secondary" }}>
            {plural(total, "review")}
          </Typography>
        </Box>
      </Box>
      <Box sx={{ mt: 2, display: "grid", gap: 0.75 }}>
        {ratings.map(({ stars, count }) => (
          <Box
            key={stars}
            role="img"
            aria-label={`${plural(count, "review")} with ${plural(stars, "star")}`}
            sx={{
              display: "grid",
              gridTemplateColumns: "3.5rem 1fr 1.5rem",
              alignItems: "center",
              gap: 1,
              fontSize: "0.875rem",
            }}
          >
            <span>{plural(stars, "star")}</span>
            <Box sx={{ height: 6, borderRadius: 3, bgcolor: "divider" }}>
              <Box
                sx={{
                  width: `${(count / total) * 100}%`,
                  height: "100%",
                  borderRadius: 3,
                  bgcolor: "star.main",
                }}
              />
            </Box>
            <Box component="span" sx={{ textAlign: "right" }}>
              {count}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

function ReviewItem({ review, isMine, canDelete, onEdit, onDelete }) {
  return (
    <Box
      component="li"
      sx={{
        py: 3,
        borderTop: 1,
        borderColor: "divider",
        "&:first-of-type": { pt: 0, borderTop: 0 },
      }}
    >
      <Box
        sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1 }}
      >
        <Typography sx={{ fontWeight: 700 }}>
          {review.user.name}
          {isMine && " (you)"}
        </Typography>
        {review.verifiedPurchase && (
          <Typography
            variant="body2"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              color: "success.main",
            }}
          >
            <VerifiedOutlinedIcon sx={{ fontSize: 16 }} />
            Verified purchase
          </Typography>
        )}
        <Typography
          variant="body2"
          sx={{ ml: { sm: "auto" }, color: "text.secondary" }}
        >
          {formatDate(review.createdAt)}
        </Typography>
      </Box>
      <Rating value={review.rating} size="small" readOnly sx={{ mt: 0.75 }} />
      <Typography
        sx={{
          mt: 0.75,
          maxWidth: "70ch",
          whiteSpace: "pre-line",
          overflowWrap: "anywhere",
        }}
      >
        {review.comment}
      </Typography>
      {canDelete && (
        <Box sx={{ mt: 1, ml: -0.75 }}>
          {isMine && (
            <Button size="small" onClick={onEdit}>
              Edit
            </Button>
          )}
          <Button size="small" color="error" onClick={onDelete}>
            Delete
          </Button>
        </Box>
      )}
    </Box>
  );
}

// onChange runs after a review is added, edited or deleted
export default function Reviews({ productId, onChange }) {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const reviews = summary?.reviews;
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const loadReviews = useCallback(
    () =>
      axiosClient
        .get(`/products/${productId}/reviews`)
        .then(({ data }) => {
          setSummary(data);
          setError("");
        })
        .catch((err) =>
          setError(getErrorMessage(err, "We couldn't load the reviews.")),
        ),
    [productId],
  );

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const mine = user && reviews?.find((review) => review.user._id === user._id);

  const handleSaved = async () => {
    await loadReviews();
    setEditing(false);
    onChange();
  };

  const closeDialog = () => {
    setToDelete(null);
    setDeleteError("");
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await axiosClient.delete(`/products/${productId}/reviews/${toDelete._id}`);
      await loadReviews();
      setEditing(false);
      closeDialog();
      onChange();
    } catch (err) {
      setDeleteError(getErrorMessage(err, "We couldn't delete this review."));
    } finally {
      setDeleting(false);
    }
  };

  let writeArea = null;
  if (!user) {
    writeArea = (
      <Box>
        <Typography sx={{ mb: 1.5, color: "text.secondary" }}>
          Have you tried this product? Sign in to rate it and leave a comment.
        </Typography>
        <Button
          component={Link}
          to="/login"
          state={{ from: `/product/${productId}` }}
          variant="outlined"
        >
          Sign in to write a review
        </Button>
      </Box>
    );
  } else if (editing || !mine) {
    writeArea = (
      <ReviewForm
        key={mine?._id ?? "new"}
        productId={productId}
        review={mine}
        onSaved={handleSaved}
        onCancel={mine ? () => setEditing(false) : undefined}
      />
    );
  }

  return (
    <Box
      component="section"
      id="reviews"
      sx={{ mt: { xs: 7, md: 11 }, scrollMarginTop: 140 }}
    >
      <Typography variant="h2" sx={{ mb: 3 }}>
        Customer reviews
      </Typography>

      {error && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" onClick={loadReviews}>
              Try again
            </Button>
          }
          sx={{ mb: 3 }}
        >
          {error}
        </Alert>
      )}

      {reviews && (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { md: "minmax(0, 5fr) minmax(0, 8fr)" },
            gap: { xs: 4, md: 7 },
            alignItems: "start",
          }}
        >
          <Box sx={{ display: "grid", gap: 4 }}>
            {reviews.length > 0 && <Summary {...summary} />}
            {writeArea}
          </Box>

          {reviews.length > 0 ? (
            <Box component="ul" sx={{ m: 0, p: 0, listStyle: "none" }}>
              {reviews.map((review) => {
                const isMine = review === mine;
                return (
                  <ReviewItem
                    key={review._id}
                    review={review}
                    isMine={isMine}
                    canDelete={isMine || isAdmin(user)}
                    onEdit={() => setEditing(true)}
                    onDelete={() => setToDelete(review)}
                  />
                );
              })}
            </Box>
          ) : (
            <Box sx={{ p: { xs: 3, md: 4 }, bgcolor: "surface.main", borderRadius: 2 }}>
              <Typography sx={{ fontWeight: 700 }}>
                No written reviews yet
              </Typography>
              <Typography sx={{ mt: 0.5, color: "text.secondary" }}>
                Be the first to say what you think.
              </Typography>
            </Box>
          )}
        </Box>
      )}

      {toDelete && (
        <Dialog open onClose={() => !deleting && closeDialog()}>
          <DialogTitle sx={{ fontWeight: 700 }}>Delete review?</DialogTitle>
          <DialogContent>
            {deleteError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {deleteError}
              </Alert>
            )}
            <Typography>
              {toDelete === mine ? "Your" : `${toDelete.user.name}'s`} review
              will be removed. This can't be undone.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button disabled={deleting} onClick={closeDialog}>
              Cancel
            </Button>
            <Button
              variant="contained"
              color="error"
              loading={deleting}
              onClick={handleDelete}
            >
              Delete
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
}
