import { Alert, Box, Button, Card, Typography } from "@mui/material";
import { useRef } from "react";
import Loader from "./Loader";
import PageControls from "./PageControls";

// The states every dashboard list shares: loading, error, empty and pages.
// `list` comes from useApi, and `children` draws the items of one page.
export default function AdminList({ list, emptyText, onPage, children }) {
  const { data, error, loading, reload } = list;
  const top = useRef(null);

  const changePage = (page) => {
    onPage(page);
    top.current.scrollIntoView();
  };

  return (
    <Box ref={top} sx={{ scrollMarginTop: 220 }}>
      {error && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" onClick={reload}>
              Try again
            </Button>
          }
        >
          {error}
        </Alert>
      )}
      {!error && !data && <Loader />}
      {!error && data && (
        <Box
          aria-busy={loading}
          sx={{ opacity: loading ? 0.6 : 1, transition: "opacity 150ms" }}
        >
          <Card>
            {data.total === 0 ? (
              <Typography sx={{ p: 4 }}>{emptyText}</Typography>
            ) : (
              children(data.items)
            )}
          </Card>
          <PageControls
            page={data.page}
            pages={data.pages}
            onChange={changePage}
          />
        </Box>
      )}
    </Box>
  );
}
