import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useState } from "react";
import useApi from "../hooks/useApi";
import { formatDate, formatPrice } from "../utils/format";
import AdminList from "./AdminList";

export default function AdminCustomers({ onViewOrders }) {
  const [page, setPage] = useState(1);
  const list = useApi("/users", { page }, "We couldn't load the customers.");

  return (
    <AdminList list={list} emptyText="No customers yet." onPage={setPage}>
      {(customers) => (
        <TableContainer>
          <Table sx={{ minWidth: 640 }}>
            <TableHead>
              <TableRow>
                <TableCell>Customer</TableCell>
                <TableCell>Joined</TableCell>
                <TableCell align="right">Orders</TableCell>
                <TableCell align="right">Total spent</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {customers.map((customer) => (
                <TableRow key={customer._id} hover>
                  <TableCell>
                    {customer.name}
                    <Typography variant="body2" sx={{ color: "text.secondary" }}>
                      {customer.email}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ whiteSpace: "nowrap" }}>
                    {formatDate(customer.createdAt)}
                  </TableCell>
                  <TableCell align="right">{customer.orderCount}</TableCell>
                  <TableCell align="right">
                    {formatPrice(customer.spent)}
                  </TableCell>
                  <TableCell align="right">
                    {customer.orderCount > 0 && (
                      <Button
                        size="small"
                        variant="outlined"
                        aria-label={`View orders from ${customer.name}`}
                        onClick={() => onViewOrders(customer.email)}
                      >
                        View orders
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </AdminList>
  );
}
