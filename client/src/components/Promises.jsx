import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import { Box, Typography } from "@mui/material";

const PROMISES = [
  { Icon: LocalShippingOutlinedIcon, text: "Free shipping on every order" },
  { Icon: ReceiptLongOutlinedIcon, text: "Follow your order from your account" },
  { Icon: VerifiedOutlinedIcon, text: "Verified purchases marked in reviews" },
];

export default function Promises() {
  return (
    <Box
      component="ul"
      aria-label="Why shop with us"
      sx={{
        m: 0,
        mt: { xs: 2, md: 3 },
        px: { xs: 2, md: 3 },
        py: 2,
        display: "flex",
        flexDirection: { xs: "column", md: "row" },
        justifyContent: "space-around",
        gap: 1.5,
        listStyle: "none",
        bgcolor: "surface.main",
        borderRadius: 2,
      }}
    >
      {PROMISES.map(({ Icon, text }) => (
        <Box
          component="li"
          key={text}
          sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
        >
          <Icon />
          <Typography sx={{ fontWeight: 500 }}>{text}</Typography>
        </Box>
      ))}
    </Box>
  );
}
