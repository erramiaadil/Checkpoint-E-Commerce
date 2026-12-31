import CloseIcon from "@mui/icons-material/Close";
import TuneIcon from "@mui/icons-material/Tune";
import {
  Alert,
  Box,
  Button,
  Drawer,
  IconButton,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import useApi from "../hooks/useApi";
import { plural } from "../utils/format";
import FilterPanel from "./FilterPanel";
import PageControls from "./PageControls";
import ProductGrid from "./ProductGrid";

// The names the API uses for each way of sorting
const SORTS = {
  newest: "Newest",
  priceLow: "Price: low to high",
  priceHigh: "Price: high to low",
  rating: "Top rated",
};

export default function ProductListing() {
  // Filters live in the address bar, so they survive refresh, Back and sharing
  const [params, setParams] = useSearchParams();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const keyword = params.get("keyword") || "";
  const category = params.get("category") || "All";
  const sort = Object.hasOwn(SORTS, params.get("sort") ?? "")
    ? params.get("sort")
    : "newest";
  const inStock = params.get("stock") === "in";

  // The server searches, filters, sorts and counts
  const { data, error, loading, reload } = useApi(
    "/products",
    {
      keyword,
      category,
      sort,
      stock: params.get("stock"),
      min: params.get("min"),
      max: params.get("max"),
      page: params.get("page"),
    },
    "We couldn't load the products.",
  );
  const total = data?.total ?? 0;
  const { min, max, lowest, highest } = data?.price ?? {
    min: 0,
    max: 0,
    lowest: 0,
    highest: 0,
  };

  // Empty values are dropped to keep the address short. Any change to the
  // search or filters goes back to the first page.
  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries({ category, page: "", ...changes }).forEach(([key, value]) =>
      value ? next.set(key, value) : next.delete(key),
    );
    setParams(next);
  };

  const priceChanged = min > lowest || max < highest;
  const filterCount =
    (category !== "All" ? 1 : 0) + (priceChanged ? 1 : 0) + (inStock ? 1 : 0);

  const clearFilters = () =>
    update({ keyword: "", category: "All", min: "", max: "", stock: "" });

  const panel = (
    <FilterPanel
      sorts={SORTS}
      sort={sort}
      onSort={(value) => update({ sort: value === "newest" ? "" : value })}
      categories={data?.categories ?? []}
      category={category}
      onCategory={(value) => update({ category: value })}
      priceLimits={[lowest, highest]}
      price={[min, max]}
      onPrice={([low, high]) =>
        update({
          min: low > lowest ? String(low) : "",
          max: high < highest ? String(high) : "",
        })
      }
      inStock={inStock}
      onInStock={(checked) => update({ stock: checked ? "in" : "" })}
      hasFilters={filterCount > 0 || Boolean(keyword)}
      onClear={clearFilters}
    />
  );

  let heading = category === "All" ? "All products" : category;
  if (keyword) heading = `Results for “${keyword}”`;

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "260px minmax(0, 1fr)" },
        gap: { md: 5 },
        alignItems: "start",
      }}
    >
      <Box
        component="aside"
        aria-label="Sort and filter"
        sx={{
          display: { xs: "none", md: "block" },
          pt: 1,
          // Stay in view only where the whole panel fits below the header.
          // On shorter screens it scrolls with the page, so it never needs
          // a scrollbar of its own.
          "@media (min-height: 830px)": { position: "sticky", top: 118 },
        }}
      >
        {panel}
      </Box>

      <Box sx={{ minWidth: 0 }}>
        <Box
          sx={{
            mb: 3,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="h2"
              component="h1"
              sx={{ overflowWrap: "anywhere" }}
            >
              {heading}
            </Typography>
            <Typography
              role="status"
              sx={{ mt: 0.5, color: "text.secondary" }}
            >
              {data ? plural(total, "product") : "Loading products"}
            </Typography>
          </Box>
          <Button
            variant="outlined"
            startIcon={<TuneIcon />}
            onClick={() => setDrawerOpen(true)}
            sx={{ display: { md: "none" }, flexShrink: 0 }}
          >
            {filterCount > 0 ? `Filters (${filterCount})` : "Filters"}
          </Button>
        </Box>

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
        {!error && !data && <ProductGrid loading besideSidebar />}
        {!error && data && total > 0 && (
          <Box
            aria-busy={loading}
            sx={{ opacity: loading ? 0.6 : 1, transition: "opacity 150ms" }}
          >
            <ProductGrid products={data.items} besideSidebar />
            <PageControls
              page={data.page}
              pages={data.pages}
              onChange={(page) => update({ page: page > 1 ? String(page) : "" })}
            />
          </Box>
        )}
        {!error && data && total === 0 && (
          <Box sx={{ p: { xs: 3, md: 5 }, bgcolor: "surface.main", borderRadius: 2 }}>
            <Typography>
              Nothing matches your search and filters. Try a wider price range
              or a more general word.
            </Typography>
            <Button variant="contained" onClick={clearFilters} sx={{ mt: 2 }}>
              Show all products
            </Button>
          </Box>
        )}
      </Box>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        sx={{ display: { md: "none" } }}
        slotProps={{
          paper: {
            "aria-label": "Filters",
            sx: { width: "min(340px, 88vw)" },
          },
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            pl: 2.5,
            pr: 1,
            py: 1,
          }}
        >
          <Typography variant="h3" component="h2">
            Sort and filter
          </Typography>
          <IconButton
            aria-label="Close filters"
            onClick={() => setDrawerOpen(false)}
          >
            <CloseIcon />
          </IconButton>
        </Box>
        <Box sx={{ flexGrow: 1, overflowY: "auto", px: 2.5, py: 1.5 }}>
          {panel}
        </Box>
        <Box sx={{ p: 2, borderTop: 1, borderColor: "divider" }}>
          <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={() => setDrawerOpen(false)}
          >
            Show {plural(total, "product")}
          </Button>
        </Box>
      </Drawer>
    </Box>
  );
}
