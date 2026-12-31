import { Box, Typography } from "@mui/material";

export default function Specifications({ specs }) {
  return (
    <Box component="section" sx={{ mt: { xs: 6, md: 9 } }}>
      <Typography variant="h2" sx={{ mb: 2 }}>
        Specifications
      </Typography>
      <Box
        component="table"
        sx={{
          width: "100%",
          maxWidth: 760,
          borderCollapse: "collapse",
          "& tr": { borderBottom: 1, borderColor: "divider" },
          "& th, & td": {
            py: 1.5,
            textAlign: "left",
            verticalAlign: "top",
            overflowWrap: "anywhere",
          },
          "& th": {
            width: "38%",
            pr: 2,
            color: "text.secondary",
            fontWeight: 400,
          },
          "& td": { fontWeight: 500 },
        }}
      >
        <tbody>
          {specs.map(({ label, value }, i) => (
            <tr key={i}>
              <th scope="row">{label}</th>
              <td>{value}</td>
            </tr>
          ))}
        </tbody>
      </Box>
    </Box>
  );
}
