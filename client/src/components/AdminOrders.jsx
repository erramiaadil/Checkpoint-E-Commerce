import {
  Box,
  Button,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { Link } from "react-router-dom";
import useApi from "../hooks/useApi";
import useDebounced from "../hooks/useDebounced";
import { formatDate, formatPrice, plural, shortId } from "../utils/format";
import AdminList from "./AdminList";
import OrderActions from "./OrderActions";
import OrderStatus from "./OrderStatus";

const STATUSES = {
  all: "All statuses",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const NO_FILTERS = { search: "", status: "all", from: "", to: "" };

// Days start at midnight where the admin is
const { timeZone } = Intl.DateTimeFormat().resolvedOptions();

// onChanged runs after an order has moved to another step
export default function AdminOrders({ initialSearch, onChanged, onError }) {
  const [filters, setFilters] = useState({
    ...NO_FILTERS,
    search: initialSearch,
  });
  const [page, setPage] = useState(1);
  const { search, status, from, to } = filters;
  const list = useApi(
    "/orders",
    {
      search: useDebounced(search.trim()),
      status: status === "all" ? "" : status,
      from,
      to,
      timeZone,
      page,
    },
    "We couldn't load the orders.",
  );

  const changeFilters = (next) => {
    setFilters(next);
    setPage(1);
  };
  const setFilter = (name) => (e) =>
    changeFilters({ ...filters, [name]: e.target.value });

  const filtered = Boolean(search.trim() || status !== "all" || from || to);

  const handleUpdated = (updated) => {
    list.setData((data) => ({
      ...data,
      items: data.items.map((o) => (o._id === updated._id ? updated : o)),
    }));
    onChanged();
  };

  return (
    <>
      <Box
        role="search"
        aria-label="Filter orders"
        sx={{
          mb: 2,
          display: "grid",
          gridTemplateColumns: {
            xs: "repeat(2, minmax(0, 1fr))",
            md: "minmax(0, 1fr) 180px 170px 170px",
          },
          gap: 1.5,
        }}
      >
        <TextField
          size="small"
          type="search"
          label="Customer or order number"
          value={search}
          onChange={setFilter("search")}
          sx={{ gridColumn: { xs: "1 / -1", md: "auto" } }}
        />
        <TextField
          select
          size="small"
          label="Status"
          value={status}
          onChange={setFilter("status")}
          sx={{ gridColumn: { xs: "1 / -1", md: "auto" } }}
        >
          {Object.entries(STATUSES).map(([value, label]) => (
            <MenuItem key={value} value={value}>
              {label}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          size="small"
          type="date"
          label="From"
          value={from}
          onChange={setFilter("from")}
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: to } }}
        />
        <TextField
          size="small"
          type="date"
          label="To"
          value={to}
          onChange={setFilter("to")}
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { min: from } }}
        />
      </Box>

      {filtered && (
        <Box sx={{ mb: 1.5, display: "flex", alignItems: "center", gap: 1 }}>
          <Typography role="status" sx={{ color: "text.secondary" }}>
            {list.data && `${plural(list.data.total, "order")} found`}
          </Typography>
          <Button size="small" onClick={() => changeFilters(NO_FILTERS)}>
            Clear filters
          </Button>
        </Box>
      )}

      <AdminList
        list={list}
        emptyText={
          filtered
            ? "No orders match these filters."
            : "No orders yet. They will appear here as customers check out."
        }
        onPage={setPage}
      >
        {(orders) => (
          <TableContainer>
            <Table sx={{ minWidth: 900 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Order</TableCell>
                  <TableCell>Customer</TableCell>
                  <TableCell>Date</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Total</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order._id} hover>
                    <TableCell>
                      <Box
                        component={Link}
                        to={`/order/${order._id}`}
                        sx={{
                          color: "inherit",
                          fontWeight: 600,
                          textUnderlineOffset: "3px",
                        }}
                      >
                        {shortId(order._id)}
                      </Box>
                    </TableCell>
                    <TableCell>
                      {order.user?.name || "Deleted customer"}
                      <Typography
                        variant="body2"
                        sx={{ color: "text.secondary" }}
                      >
                        {order.user?.email}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ whiteSpace: "nowrap" }}>
                      {formatDate(order.createdAt)}
                    </TableCell>
                    <TableCell>
                      <OrderStatus status={order.status} />
                    </TableCell>
                    <TableCell align="right">
                      {formatPrice(order.totalPrice)}
                    </TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: "inline-flex", gap: 1 }}>
                        <OrderActions
                          order={order}
                          size="small"
                          onUpdated={handleUpdated}
                          onError={onError}
                        />
                        <Button
                          component={Link}
                          to={`/order/${order._id}`}
                          size="small"
                          variant="outlined"
                          aria-label={`View order ${shortId(order._id)}`}
                        >
                          View
                        </Button>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </AdminList>
    </>
  );
}
