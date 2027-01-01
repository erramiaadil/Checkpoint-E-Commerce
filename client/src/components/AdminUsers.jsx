import {
  Alert,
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
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import useApi from "../hooks/useApi";
import useDebounced from "../hooks/useDebounced";
import { formatDate, formatPrice, getErrorMessage } from "../utils/format";
import { ROLES } from "../utils/roles";
import AdminList from "./AdminList";
import ConfirmDialog from "./ConfirmDialog";

const roleOptions = Object.entries(ROLES).map(([value, label]) => (
  <MenuItem key={value} value={value}>
    {label}
  </MenuItem>
));

export default function AdminUsers({ onViewOrders }) {
  const { user: me } = useAuth();
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [page, setPage] = useState(1);
  const list = useApi(
    "/users",
    {
      search: useDebounced(search.trim()),
      role: role === "all" ? "" : role,
      page,
    },
    "We couldn't load the users.",
  );
  const [change, setChange] = useState(null); // { user, role } or { user, remove }
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleConfirm = async () => {
    const path = `/users/${change.user._id}`;
    setError("");
    setSaving(true);
    try {
      if (change.remove) await axiosClient.delete(path);
      else await axiosClient.put(`${path}/role`, { role: change.role });
    } catch (err) {
      setError(getErrorMessage(err, "We couldn't save this change."));
    }
    list.reload();
    setSaving(false);
    setChange(null);
  };

  return (
    <>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      <Box
        role="search"
        aria-label="Filter users"
        sx={{
          mb: 2,
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "minmax(0, 1fr) 180px" },
          gap: 1.5,
        }}
      >
        <TextField
          size="small"
          type="search"
          label="Name or email"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <TextField
          select
          size="small"
          label="Role"
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
        >
          <MenuItem value="all">All roles</MenuItem>
          {roleOptions}
        </TextField>
      </Box>

      <AdminList
        list={list}
        emptyText="No users match these filters."
        onPage={setPage}
      >
        {(users) => (
          <TableContainer>
            <Table sx={{ minWidth: 820 }}>
              <TableHead>
                <TableRow>
                  <TableCell>User</TableCell>
                  <TableCell>Role</TableCell>
                  <TableCell>Joined</TableCell>
                  <TableCell align="right">Orders</TableCell>
                  <TableCell align="right">Total spent</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user._id} hover>
                    <TableCell>
                      {user.name}
                      {user._id === me._id && " (you)"}
                      <Typography
                        variant="body2"
                        sx={{ color: "text.secondary" }}
                      >
                        {user.email}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {user._id === me._id ? (
                        ROLES[user.role]
                      ) : (
                        <TextField
                          select
                          size="small"
                          value={user.role}
                          onChange={(e) =>
                            setChange({ user, role: e.target.value })
                          }
                          slotProps={{
                            select: {
                              SelectDisplayProps: {
                                "aria-label": `Role of ${user.name}: ${ROLES[user.role]}`,
                              },
                            },
                          }}
                          sx={{ width: 130 }}
                        >
                          {roleOptions}
                        </TextField>
                      )}
                    </TableCell>
                    <TableCell sx={{ whiteSpace: "nowrap" }}>
                      {formatDate(user.createdAt)}
                    </TableCell>
                    <TableCell align="right">{user.orderCount}</TableCell>
                    <TableCell align="right">{formatPrice(user.spent)}</TableCell>
                    <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                      {user.orderCount > 0 && (
                        <Button
                          size="small"
                          aria-label={`View orders from ${user.name}`}
                          onClick={() => onViewOrders(user.email)}
                        >
                          View orders
                        </Button>
                      )}
                      {user._id !== me._id && (
                        <Button
                          size="small"
                          color="error"
                          aria-label={`Delete ${user.name}`}
                          onClick={() => setChange({ user, remove: true })}
                        >
                          Delete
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

      {change && (
        <ConfirmDialog
          title={change.remove ? "Delete user?" : "Change role?"}
          text={
            change.remove
              ? `${change.user.name} will no longer be able to sign in. Their orders and reviews stay. This can't be undone.`
              : `${change.user.name} will change from ${ROLES[change.user.role]} to ${ROLES[change.role]} right away.`
          }
          confirmLabel={change.remove ? "Delete" : "Change role"}
          confirmColor={change.remove ? "error" : "primary"}
          working={saving}
          onConfirm={handleConfirm}
          onClose={() => setChange(null)}
        />
      )}
    </>
  );
}
