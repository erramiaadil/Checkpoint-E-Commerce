import {
  Alert,
  Box,
  Button,
  Card,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";
import { useState } from "react";
import useApi from "../hooks/useApi";
import { formatPrice, plural } from "../utils/format";
import { axisTicks } from "../utils/sales";
import Loader from "./Loader";

const RANGES = { week: "7 days", month: "30 days", year: "12 months" };

// Days start at midnight where the admin is
const { timeZone } = Intl.DateTimeFormat().resolvedOptions();

const CHART_HEIGHT = 220;

const compactPrice = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});

function SalesChart({ periods }) {
  const ticks = axisTicks(Math.max(...periods.map((p) => p.sales)));
  const top = ticks.at(-1);
  // Label about six columns, always including the latest one
  const every = Math.ceil(periods.length / 6);

  return (
    <Box
      aria-hidden="true" // The table view gives the same figures as text
      sx={{ display: "grid", gridTemplateColumns: "auto minmax(0, 1fr)", gap: 1 }}
    >
      <Box
        sx={{
          height: CHART_HEIGHT,
          display: "flex",
          flexDirection: "column-reverse",
          justifyContent: "space-between",
          fontSize: "0.75rem",
          lineHeight: 0,
          textAlign: "right",
          color: "text.secondary",
        }}
      >
        {ticks.map((tick) => (
          <span key={tick}>{compactPrice.format(tick)}</span>
        ))}
      </Box>
      <Box
        sx={{
          position: "relative",
          height: CHART_HEIGHT,
          display: "flex",
          borderBottom: 1,
          borderColor: "outline.main",
        }}
      >
        {ticks.slice(1).map((tick) => (
          <Box
            key={tick}
            sx={{
              position: "absolute",
              insetInline: 0,
              bottom: `${(tick / top) * 100}%`,
              borderTop: 1,
              borderColor: "divider",
            }}
          />
        ))}
        {periods.map((period) => (
          <Tooltip
            key={period.key}
            enterTouchDelay={0}
            placement="top"
            title={
              <>
                <strong>{formatPrice(period.sales)}</strong>
                <br />
                {period.long}, {plural(period.orders, "order")}
              </>
            }
          >
            <Box
              sx={{
                // The whole column reacts, not only the bar
                position: "relative",
                flex: 1,
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "center",
                px: "1px",
                "&:hover": { bgcolor: "action.hover" },
              }}
            >
              <Box
                sx={{
                  width: "100%",
                  maxWidth: 28,
                  height: `${(period.sales / top) * 100}%`,
                  minHeight: period.sales > 0 ? 2 : 0,
                  bgcolor: "primary.main",
                  borderRadius: "4px 4px 0 0",
                }}
              />
            </Box>
          </Tooltip>
        ))}
      </Box>
      <Box sx={{ gridColumn: 2, display: "flex", height: 18 }}>
        {periods.map((period, i) => (
          <Box
            key={period.key}
            sx={{
              flex: "1 1 0",
              minWidth: 0,
              display: "flex",
              justifyContent: "center",
              fontSize: "0.75rem",
              whiteSpace: "nowrap",
              color: "text.secondary",
            }}
          >
            {(periods.length - 1 - i) % every === 0 && period.short}
          </Box>
        ))}
      </Box>
    </Box>
  );
}

function SalesTable({ periods }) {
  return (
    <Box sx={{ maxHeight: 320, overflowY: "auto" }}>
      <Table size="small" stickyHeader>
        <TableHead>
          <TableRow>
            <TableCell>Period</TableCell>
            <TableCell align="right">Orders</TableCell>
            <TableCell align="right">Sales</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {periods.toReversed().map((period) => (
            <TableRow key={period.key}>
              <TableCell>{period.long}</TableCell>
              <TableCell align="right">{period.orders}</TableCell>
              <TableCell align="right">{formatPrice(period.sales)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );
}

// A list where each row has a bar showing its size next to the largest
function RankedList({ title, rows, valueOf, format }) {
  const largest = Math.max(...rows.map(valueOf));

  return (
    <Card sx={{ p: { xs: 2, md: 3 } }}>
      <Typography variant="h3" sx={{ mb: 2.5 }}>
        {title}
      </Typography>
      <Box
        component="ol"
        sx={{ m: 0, p: 0, display: "grid", gap: 2, listStyle: "none" }}
      >
        {rows.map((row) => (
          <li key={row._id}>
            <Box
              sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}
            >
              <Typography variant="body2" noWrap title={row.name}>
                {row.name}
              </Typography>
              <Typography
                variant="body2"
                sx={{ flexShrink: 0, fontWeight: 700 }}
              >
                {format(row)}
              </Typography>
            </Box>
            <Box
              sx={{
                mt: 0.75,
                width: `${(valueOf(row) / largest) * 100}%`,
                height: 8,
                bgcolor: "primary.main",
                borderRadius: "0 4px 4px 0",
              }}
            />
          </li>
        ))}
      </Box>
    </Card>
  );
}

export default function SalesOverview() {
  const [range, setRange] = useState("month");
  const [asTable, setAsTable] = useState(false);
  const { data: summary, error, loading } = useApi(
    "/admin/sales",
    { range, timeZone },
    "We couldn't load the sales.",
  );

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!summary) return <Loader />;

  return (
    <Box
      aria-busy={loading}
      sx={{
        display: "grid",
        gap: 2,
        opacity: loading ? 0.6 : 1,
        transition: "opacity 150ms",
      }}
    >
      <Box>
        <ToggleButtonGroup
          exclusive
          size="small"
          value={range}
          onChange={(e, value) => value && setRange(value)}
          aria-label="Period"
        >
          {Object.entries(RANGES).map(([value, label]) => (
            <ToggleButton key={value} value={value} sx={{ px: 2 }}>
              {label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Box>

      <Card sx={{ p: { xs: 2, md: 3 } }}>
        <Box
          sx={{
            mb: 3,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Box>
            <Typography variant="h3">Sales</Typography>
            <Typography sx={{ mt: 0.5, color: "text.secondary" }}>
              {formatPrice(summary.sales)} from {plural(summary.orders, "order")},
              not counting cancelled orders
            </Typography>
          </Box>
          {summary.orders > 0 && (
            <Button size="small" onClick={() => setAsTable(!asTable)}>
              {asTable ? "Show chart" : "Show table"}
            </Button>
          )}
        </Box>
        {summary.orders === 0 && (
          <Typography>No sales in this period.</Typography>
        )}
        {summary.orders > 0 &&
          (asTable ? (
            <SalesTable periods={summary.periods} />
          ) : (
            <SalesChart periods={summary.periods} />
          ))}
      </Card>

      {summary.orders > 0 && (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              md: "repeat(2, minmax(0, 1fr))",
            },
            gap: 2,
          }}
        >
          <RankedList
            title="Best sellers"
            rows={summary.bestSellers}
            valueOf={(row) => row.units}
            format={(row) => `${row.units} sold`}
          />
          <RankedList
            title="Sales by category"
            rows={summary.categories}
            valueOf={(row) => row.sales}
            format={(row) => formatPrice(row.sales)}
          />
        </Box>
      )}
    </Box>
  );
}
