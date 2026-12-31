import {
  Alert,
  Box,
  Button,
  MenuItem,
  Rating,
  TextField,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import useApi from "../hooks/useApi";
import { formatDate, getErrorMessage } from "../utils/format";
import AdminList from "./AdminList";
import ConfirmDialog from "./ConfirmDialog";
import ProductThumb from "./ProductThumb";

const SORTS = { newest: "Newest first", lowest: "Lowest rated first" };

export default function AdminReviews() {
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const list = useApi(
    "/reviews",
    { sort, page },
    "We couldn't load the reviews.",
  );
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    setError("");
    setDeleting(true);
    try {
      await axiosClient.delete(
        `/products/${toDelete.product._id}/reviews/${toDelete._id}`,
      );
    } catch (err) {
      setError(getErrorMessage(err, "We couldn't delete this review."));
    }
    list.reload(); // Also after an error: it may already have been deleted
    setDeleting(false);
    setToDelete(null);
  };

  return (
    <>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      <TextField
        select
        size="small"
        label="Sort by"
        value={sort}
        onChange={(e) => {
          setSort(e.target.value);
          setPage(1);
        }}
        sx={{ mb: 2, width: 200 }}
      >
        {Object.entries(SORTS).map(([value, label]) => (
          <MenuItem key={value} value={value}>
            {label}
          </MenuItem>
        ))}
      </TextField>
      <AdminList
        list={list}
        emptyText="No reviews yet. They will appear here as customers write them."
        onPage={setPage}
      >
        {(reviews) => (
          <Box component="ul" sx={{ m: 0, p: 0, listStyle: "none" }}>
            {reviews.map((review) => (
              <Box
                component="li"
                key={review._id}
                sx={{
                  display: "flex",
                  gap: 2,
                  p: { xs: 2, md: 2.5 },
                  "& + &": { borderTop: 1, borderColor: "divider" },
                }}
              >
                <ProductThumb src={review.product.image} size={56} />
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Box
                    component={Link}
                    to={`/product/${review.product._id}`}
                    sx={{
                      color: "inherit",
                      fontWeight: 600,
                      textDecoration: "none",
                      "&:hover": { textDecoration: "underline" },
                    }}
                  >
                    {review.product.name}
                  </Box>
                  <Box
                    sx={{
                      mt: 0.5,
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      columnGap: 1,
                    }}
                  >
                    <Rating value={review.rating} size="small" readOnly />
                    <Typography variant="body2" sx={{ color: "text.secondary" }}>
                      {review.user?.name || "Deleted customer"},{" "}
                      {formatDate(review.createdAt)}
                      {review.verifiedPurchase && ", verified purchase"}
                    </Typography>
                  </Box>
                  <Typography
                    sx={{
                      mt: 0.75,
                      maxWidth: "80ch",
                      whiteSpace: "pre-line",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {review.comment}
                  </Typography>
                </Box>
                <Box>
                  <Button
                    size="small"
                    color="error"
                    aria-label={`Delete review of ${review.product.name}`}
                    onClick={() => setToDelete(review)}
                  >
                    Delete
                  </Button>
                </Box>
              </Box>
            ))}
          </Box>
        )}
      </AdminList>
      {toDelete && (
        <ConfirmDialog
          title="Delete review?"
          text={`This review of ${toDelete.product.name} will be removed. This can't be undone.`}
          confirmLabel="Delete"
          working={deleting}
          onConfirm={handleDelete}
          onClose={() => setToDelete(null)}
        />
      )}
    </>
  );
}
