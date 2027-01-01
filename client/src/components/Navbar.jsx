import CloseIcon from "@mui/icons-material/Close";
import MenuIcon from "@mui/icons-material/Menu";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import {
  Badge,
  Box,
  Button,
  Container,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import { useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useCatalog } from "../context/CatalogContext";
import Logo from "./Logo";
import SearchForm from "./SearchForm";
import ThemeToggle from "./ThemeToggle";
import { isStaff } from "../utils/roles";

const categoryPath = (category) => `/?category=${encodeURIComponent(category)}`;

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountAnchor, setAccountAnchor] = useState(null);
  const { totalItems, setDrawerOpen } = useCart();
  const { user, logout } = useAuth();
  const { categories } = useCatalog();
  const [searchParams] = useSearchParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const keyword = searchParams.get("keyword") || "";
  const activeCategory = searchParams.get("category");

  const handleSearch = (term) => {
    // Keep the filters when already in the shop, but go back to page one
    const next = new URLSearchParams(pathname === "/" ? searchParams : "");
    next.delete("page");
    if (!next.has("category")) next.set("category", "All");
    if (term) next.set("keyword", term);
    else next.delete("keyword");
    // Back leaves the search, instead of stepping through what was typed
    navigate(`/?${next}`, { replace: Boolean(keyword) });
  };

  // The product list updates while typing, so it needs no suggestions
  const showingList = pathname === "/" && Boolean(keyword || activeCategory);
  const searchForm = (
    <SearchForm
      keyword={keyword}
      suggest={!showingList}
      onSearch={handleSearch}
    />
  );

  const shopLinks = [
    { label: "All products", value: "All" },
    ...categories.map((category) => ({ label: category, value: category })),
  ];

  const accountLinks = user
    ? [
        { label: "My account", to: "/profile" },
        ...(isStaff(user)
          ? [{ label: "Dashboard", to: "/admin" }]
          : []),
      ]
    : [
        { label: "Sign in", to: "/login" },
        { label: "Create account", to: "/register" },
      ];

  const closeAccount = () => setAccountAnchor(null);
  const handleLogout = () => {
    logout();
    // A full load clears everything held in memory for the previous user
    window.location.assign("/");
  };

  return (
    <>
      <Box sx={{ bgcolor: "primary.main", color: "primary.contrastText", py: 0.75 }}>
        <Typography variant="body2" sx={{ textAlign: "center", fontWeight: 600 }}>
          Free shipping on every order
        </Typography>
      </Box>

      <Box
        component="header"
        sx={{
          position: "sticky",
          top: 0,
          zIndex: "appBar",
          bgcolor: "background.default",
          borderBottom: 1,
          borderColor: "divider",
        }}
      >
        <Container maxWidth="xl">
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: { xs: 1, md: 4 },
              height: { xs: 60, md: 76 },
            }}
          >
            <IconButton
              edge="start"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
              sx={{ display: { md: "none" }, color: "text.primary" }}
            >
              <MenuIcon />
            </IconButton>

            <Logo component={Link} to="/" />

            <Box
              sx={{
                display: { xs: "none", md: "block" },
                flexGrow: 1,
                maxWidth: 560,
                mx: "auto",
              }}
            >
              {searchForm}
            </Box>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                ml: { xs: "auto", md: 0 },
              }}
            >
              <Button
                startIcon={<PersonOutlinedIcon />}
                aria-haspopup={user ? "menu" : undefined}
                onClick={(e) =>
                  user ? setAccountAnchor(e.currentTarget) : navigate("/login")
                }
                sx={{ display: { xs: "none", md: "inline-flex" }, px: 1.5 }}
              >
                {user ? "Account" : "Sign in"}
              </Button>
              <ThemeToggle />
              <IconButton
                aria-label={`Open cart, ${totalItems} items`}
                onClick={() => setDrawerOpen(true)}
                sx={{ color: "text.primary" }}
              >
                <Badge badgeContent={totalItems} color="secondary">
                  <ShoppingBagOutlinedIcon />
                </Badge>
              </IconButton>
            </Box>
          </Box>

          <Box sx={{ display: { md: "none" }, pb: 1.5 }}>{searchForm}</Box>

          <Box
            component="nav"
            aria-label="Categories"
            sx={{ display: { xs: "none", md: "flex" }, gap: 4 }}
          >
            {shopLinks.map(({ label, value }) => (
              <Box
                key={value}
                component={Link}
                to={categoryPath(value)}
                aria-current={activeCategory === value ? "page" : undefined}
                sx={{
                  pb: 1.5,
                  color: "text.primary",
                  fontWeight: 500,
                  textDecoration: "none",
                  borderBottom: 2,
                  borderColor:
                    activeCategory === value ? "primary.main" : "transparent",
                  "&:hover": { borderColor: "primary.main" },
                }}
              >
                {label}
              </Box>
            ))}
          </Box>
        </Container>
      </Box>

      <Menu
        anchorEl={accountAnchor}
        open={Boolean(accountAnchor)}
        onClose={closeAccount}
      >
        {accountLinks.map(({ label, to }) => (
          <MenuItem key={to} component={Link} to={to} onClick={closeAccount}>
            {label}
          </MenuItem>
        ))}
        <MenuItem onClick={handleLogout}>Sign out</MenuItem>
      </Menu>

      <Drawer open={mobileOpen} onClose={() => setMobileOpen(false)}>
        <Box
          sx={{ width: 290 }}
          onClick={() => setMobileOpen(false)}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              pl: 2,
              pr: 1,
              height: 60,
            }}
          >
            <Typography sx={{ fontWeight: 700 }}>
              {user ? `Hi, ${user.name}` : "Menu"}
            </Typography>
            <IconButton aria-label="Close menu">
              <CloseIcon />
            </IconButton>
          </Box>
          <Divider />
          <List component="nav" aria-label="Shop">
            {shopLinks.map(({ label, value }) => (
              <ListItemButton
                key={value}
                component={Link}
                to={categoryPath(value)}
                selected={activeCategory === value}
              >
                <ListItemText primary={label} />
              </ListItemButton>
            ))}
          </List>
          <Divider />
          <List component="nav" aria-label="Account">
            {accountLinks.map(({ label, to }) => (
              <ListItemButton key={to} component={Link} to={to}>
                <ListItemText primary={label} />
              </ListItemButton>
            ))}
            {user && (
              <ListItemButton onClick={handleLogout}>
                <ListItemText primary="Sign out" />
              </ListItemButton>
            )}
          </List>
        </Box>
      </Drawer>
    </>
  );
}
