// The categories a product can have, in the order the shop shows them
export const CATEGORIES = [
  "Electronics",
  "Wearables",
  "Accessories",
  "Footwear",
  "Fashion",
];

// Products with this many left, or fewer, count as low on stock.
// The labels on the site use the same number (client/src/constants.js).
export const LOW_STOCK_LIMIT = 5;

// Customers shop, staff prepare orders and stock, and admins do everything
export const ROLES = ["customer", "staff", "admin"];
