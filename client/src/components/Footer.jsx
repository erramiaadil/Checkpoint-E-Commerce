import { Box, Container, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCatalog } from "../context/CatalogContext";
import Logo from "./Logo";

const REPOSITORY = "https://github.com/erramiaadil/Checkpoint-E-Commerce";

const FooterColumn = ({ title, links }) => (
  <Box component="nav" aria-label={title}>
    <Typography sx={{ mb: 1, fontWeight: 700 }}>{title}</Typography>
    {links.map(({ label, to }) => (
      <Typography
        key={label}
        variant="body2"
        component={Link}
        to={to}
        sx={{
          display: "block",
          py: 0.6,
          color: "text.secondary",
          textDecoration: "none",
          "&:hover": { color: "text.primary", textDecoration: "underline" },
        }}
      >
        {label}
      </Typography>
    ))}
  </Box>
);

export default function Footer() {
  const { user } = useAuth();
  const { categories } = useCatalog();

  return (
    <Box
      component="footer"
      sx={{
        mt: { xs: 8, md: 12 },
        bgcolor: "surface.main",
        borderTop: 1,
        borderColor: "divider",
      }}
    >
      <Container maxWidth="xl" sx={{ py: { xs: 5, md: 7 } }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr 1fr", md: "2fr 1fr 1fr" },
            gap: 4,
          }}
        >
          <Box sx={{ gridColumn: { xs: "1 / -1", md: "auto" } }}>
            <Logo />
            <Typography
              variant="body2"
              sx={{ mt: 1, maxWidth: 340, color: "text.secondary" }}
            >
              Good gear, well lit. Free shipping on every order.
            </Typography>
            <Typography
              component={Link}
              to="/about"
              variant="body2"
              sx={{ mt: 1.5, display: "inline-block", color: "text.primary" }}
            >
              About Afterlit
            </Typography>
          </Box>
          <FooterColumn
            title="Shop"
            links={["All", ...categories].map((category) => ({
              label: category === "All" ? "All products" : category,
              to: `/?category=${encodeURIComponent(category)}`,
            }))}
          />
          <FooterColumn
            title="Account"
            links={[
              ...(user
                ? [{ label: "My orders", to: "/profile" }]
                : [
                    { label: "Sign in", to: "/login" },
                    { label: "Create account", to: "/register" },
                  ]),
              { label: "Cart", to: "/cart" },
            ]}
          />
        </Box>
        <Box
          sx={{
            mt: 5,
            pt: 3,
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            columnGap: 4,
            rowGap: 1,
            borderTop: 1,
            borderColor: "divider",
            color: "text.secondary",
          }}
        >
          <Typography variant="body2">
            © {new Date().getFullYear()} Afterlit. Demo store: payments are
            simulated.
          </Typography>
          <Typography variant="body2">
            Built with React, Node, Express and MongoDB.{" "}
            <Box
              component="a"
              href={REPOSITORY}
              target="_blank"
              rel="noreferrer"
              sx={{ color: "text.primary" }}
            >
              See the code on GitHub
            </Box>
          </Typography>
        </Box>
      </Container>
    </Box>
  );
}
