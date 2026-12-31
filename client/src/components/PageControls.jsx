import { Box, Pagination } from "@mui/material";

export default function PageControls({ page, pages, onChange }) {
  if (pages <= 1) return null;

  return (
    <Box sx={{ mt: 4, display: "flex", justifyContent: "center" }}>
      <Pagination
        page={page}
        count={pages}
        onChange={(e, next) => next !== page && onChange(next)}
        color="primary"
        shape="rounded"
        siblingCount={0}
      />
    </Box>
  );
}
