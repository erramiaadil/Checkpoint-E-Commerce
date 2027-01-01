import {
  Box,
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
import useApi from "../hooks/useApi";
import useDebounced from "../hooks/useDebounced";
import { formatDateTime } from "../utils/format";
import { ROLES } from "../utils/roles";
import AdminList from "./AdminList";

// Who did what, and when. It can only be read.
export default function AdminAudit() {
  const [search, setSearch] = useState("");
  const [action, setAction] = useState("all");
  const [page, setPage] = useState(1);
  const list = useApi(
    "/audit",
    {
      search: useDebounced(search.trim()),
      action: action === "all" ? "" : action,
      page,
    },
    "We couldn't load the audit log.",
  );

  return (
    <>
      <Box
        role="search"
        aria-label="Filter the audit log"
        sx={{
          mb: 2,
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "minmax(0, 1fr) 220px" },
          gap: 1.5,
        }}
      >
        <TextField
          size="small"
          type="search"
          label="Person, product or order"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <TextField
          select
          size="small"
          label="Action"
          value={action}
          onChange={(e) => {
            setAction(e.target.value);
            setPage(1);
          }}
        >
          <MenuItem value="all">All actions</MenuItem>
          {(list.data?.actions ?? []).map(({ value, label }) => (
            <MenuItem key={value} value={value}>
              {label}
            </MenuItem>
          ))}
        </TextField>
      </Box>
      <AdminList
        list={list}
        emptyText="Nothing recorded here yet."
        onPage={setPage}
      >
        {(entries) => (
          <TableContainer>
            <Table sx={{ minWidth: 760 }}>
              <TableHead>
                <TableRow>
                  <TableCell>When</TableCell>
                  <TableCell>Who</TableCell>
                  <TableCell>Action</TableCell>
                  <TableCell>What</TableCell>
                  <TableCell>Details</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {entries.map((entry) => (
                  <TableRow key={entry._id} hover>
                    <TableCell sx={{ whiteSpace: "nowrap" }}>
                      {formatDateTime(entry.createdAt)}
                    </TableCell>
                    <TableCell>
                      {entry.actor?.name ?? "Visitor"}
                      {entry.actor && (
                        <Typography
                          variant="body2"
                          sx={{ color: "text.secondary" }}
                        >
                          {ROLES[entry.actor.role]}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>{entry.label}</TableCell>
                    <TableCell sx={{ overflowWrap: "anywhere" }}>
                      {entry.target}
                    </TableCell>
                    <TableCell sx={{ overflowWrap: "anywhere" }}>
                      {entry.details}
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
