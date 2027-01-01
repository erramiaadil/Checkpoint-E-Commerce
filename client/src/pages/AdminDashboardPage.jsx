import AddIcon from "@mui/icons-material/Add";
import {
  Alert,
  Box,
  Button,
  Card,
  Container,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import { useState } from "react";
import AdminAudit from "../components/AdminAudit";
import AdminOrders from "../components/AdminOrders";
import AdminProducts from "../components/AdminProducts";
import AdminReviews from "../components/AdminReviews";
import AdminUsers from "../components/AdminUsers";
import Loader from "../components/Loader";
import ProductFormDialog from "../components/ProductFormDialog";
import SalesOverview from "../components/SalesOverview";
import { useAuth } from "../context/AuthContext";
import { useCatalog } from "../context/CatalogContext";
import useApi from "../hooks/useApi";
import usePageTitle from "../hooks/usePageTitle";
import { formatPrice } from "../utils/format";
import { isAdmin } from "../utils/roles";

export default function AdminDashboardPage() {
  const admin = isAdmin(useAuth().user); // Staff see orders and products only
  const { refreshCategories } = useCatalog();
  const {
    data: totals,
    error: totalsError,
    reload: reloadTotals,
  } = useApi("/admin/stats", {}, "We couldn't load the dashboard.");
  const [error, setError] = useState("");
  const [tab, setTab] = useState(admin ? "overview" : "orders");
  const [orderSearch, setOrderSearch] = useState("");
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(0); // Starts the product list afresh
  usePageTitle("Dashboard");

  const handleProductsChanged = () => {
    reloadTotals();
    refreshCategories();
  };

  const openTab = (value, search = "") => {
    setError("");
    setOrderSearch(search);
    setTab(value);
  };

  if (!totals && !totalsError) return <Loader />;

  const stats = [
    ...(admin
      ? [{ label: "Total sales", value: formatPrice(totals?.totalSales) }]
      : []),
    { label: "Orders", value: totals?.orders ?? "–" },
    { label: "To deliver", value: totals?.toDeliver ?? "–" },
    { label: "Low or out of stock", value: totals?.lowStock ?? "–" },
  ];
  const count = (number) => (totals ? ` (${number})` : "");

  return (
    <Container maxWidth="xl" sx={{ pt: { xs: 3, md: 5 } }}>
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        <Typography variant="h2" component="h1">
          Dashboard
        </Typography>
        {admin && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setAdding(true)}
          >
            Add product
          </Button>
        )}
      </Box>

      {(error || totalsError) && (
        <Alert severity="error" sx={{ mt: 3 }}>
          {error || totalsError}
        </Alert>
      )}

      <Card
        component="dl"
        sx={{
          mt: 3,
          mb: 4,
          display: "grid",
          gridTemplateColumns: {
            xs: "repeat(2, minmax(0, 1fr))",
            md: `repeat(${stats.length}, minmax(0, 1fr))`,
          },
          gap: "1px",
          bgcolor: "divider",
        }}
      >
        {stats.map(({ label, value }) => (
          <Box
            key={label}
            sx={{ p: { xs: 2, md: 3 }, bgcolor: "background.paper" }}
          >
            <Typography
              component="dt"
              variant="body2"
              sx={{ color: "text.secondary" }}
            >
              {label}
            </Typography>
            <Typography
              component="dd"
              sx={{
                m: 0,
                mt: 0.5,
                fontSize: { xs: "1.25rem", md: "1.625rem" },
                fontWeight: 700,
              }}
            >
              {value}
            </Typography>
          </Box>
        ))}
      </Card>

      <Tabs
        value={tab}
        onChange={(e, value) => openTab(value)}
        aria-label="Dashboard sections"
        variant="scrollable"
        allowScrollButtonsMobile
      >
        {admin && <Tab value="overview" label="Sales" />}
        <Tab value="orders" label={`Orders${count(totals?.orders)}`} />
        <Tab value="products" label={`Products${count(totals?.products)}`} />
        {admin && <Tab value="reviews" label="Reviews" />}
        {admin && <Tab value="users" label="Users" />}
        {admin && <Tab value="audit" label="Audit log" />}
      </Tabs>
      <Box sx={{ mt: 2 }}>
        {tab === "overview" && <SalesOverview />}
        {tab === "orders" && (
          <AdminOrders
            initialSearch={orderSearch}
            onChanged={reloadTotals}
            onError={setError}
          />
        )}
        {tab === "products" && (
          <AdminProducts
            key={added}
            onChanged={handleProductsChanged}
            onError={setError}
          />
        )}
        {tab === "reviews" && <AdminReviews />}
        {tab === "users" && (
          <AdminUsers onViewOrders={(email) => openTab("orders", email)} />
        )}
        {tab === "audit" && <AdminAudit />}
      </Box>

      {adding && (
        <ProductFormDialog
          onClose={() => setAdding(false)}
          onSaved={() => {
            setAdding(false);
            setAdded(added + 1);
            handleProductsChanged();
          }}
        />
      )}
    </Container>
  );
}
