import { Box, Button, Container, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import Logo from "../components/Logo";
import usePageTitle from "../hooks/usePageTitle";

const POINTS = [
  {
    title: "One light, one product",
    text: "Point at a product and its photo lights up. In the dark theme, the light on the front page follows your cursor.",
  },
  {
    title: "What you see is what's left",
    text: "Stock changes the moment someone orders, so two people can't buy the last one. If an order is cancelled, its items go back on sale.",
  },
  {
    title: "Reviews you can weigh",
    text: "Anyone with an account can leave a review. Those from people who ordered the product here are marked as verified purchases.",
  },
];

export default function AboutPage() {
  usePageTitle("About");

  return (
    <Container maxWidth="lg" sx={{ pt: { xs: 4, md: 9 } }}>
      <Box sx={{ maxWidth: "62ch" }}>
        <Typography variant="h1">
          The shop that keeps a light on
        </Typography>
        <Typography sx={{ mt: 3, fontSize: "1.125rem" }}>
          Afterlit is a small shop for things worth a closer look: headphones,
          keyboards, watches, bags and shoes. The name joins “after dark” and
          “lit”, and the look comes from a photo studio at night, where the room
          is dark and one lamp shows you the product.
        </Typography>
      </Box>

      <Box
        sx={{
          mt: { xs: 6, md: 9 },
          display: "grid",
          gridTemplateColumns: { md: "repeat(3, minmax(0, 1fr))" },
          gap: { xs: 4, md: 5 },
        }}
      >
        {POINTS.map(({ title, text }) => (
          <Box
            key={title}
            component="section"
            sx={{ pt: 2.5, borderTop: 2, borderColor: "primary.main" }}
          >
            <Typography variant="h3" component="h2">
              {title}
            </Typography>
            <Typography sx={{ mt: 1, color: "text.secondary" }}>
              {text}
            </Typography>
          </Box>
        ))}
      </Box>

      <Box
        component="section"
        sx={{
          mt: { xs: 6, md: 9 },
          p: { xs: 3, md: 5 },
          bgcolor: "surface.main",
          borderRadius: 2,
        }}
      >
        <Typography variant="h3" component="h2">
          A student project
        </Typography>
        <Typography sx={{ mt: 1, maxWidth: "62ch", color: "text.secondary" }}>
          <Logo sx={{ fontSize: "1em" }} /> was built for a master's degree. You
          can browse, order and write reviews as in any shop, but payments are
          simulated and nothing is sent.
        </Typography>
        <Button
          component={Link}
          to="/?category=All"
          variant="contained"
          size="large"
          sx={{ mt: 3 }}
        >
          Browse products
        </Button>
      </Box>
    </Container>
  );
}
