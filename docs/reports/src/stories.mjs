// The product backlog: [number, as a, I want to, so that, priority, points]
export const SPRINTS = {
  1: {
    title: "Accounts and catalogue",
    stories: [
      ["1.1", "visitor", "create an account and sign in", "my orders are kept in one place", "High", 5],
      ["1.2", "user", "edit my name and password", "my account stays correct and safe", "Medium", 3],
      ["1.3", "visitor", "browse products in pages", "I can see everything the shop sells", "High", 5],
      ["1.4", "visitor", "search with suggestions", "I find a product by typing a few letters", "High", 5],
      ["1.5", "visitor", "filter by category, price and stock, and sort", "I only see products that suit me", "High", 5],
      ["1.6", "visitor", "see photos, specifications and similar products", "I can decide without visiting a shop", "High", 5],
      ["1.7", "visitor", "use the shop on a phone, in a light or dark theme", "it is comfortable anywhere", "Medium", 3],
    ],
  },
  2: {
    title: "Cart, orders and reviews",
    stories: [
      ["2.1", "visitor", "fill and change a cart", "I can prepare an order at my own pace", "High", 5],
      ["2.2", "customer", "place an order with my address", "the products are sent to me", "High", 8],
      ["2.3", "customer", "follow my orders", "I know when they will arrive", "High", 3],
      ["2.4", "customer", "write, edit and delete my review", "I can share my experience", "Medium", 5],
      ["2.5", "visitor", "see which reviews come from buyers", "I know which ones to trust", "Medium", 2],
      ["2.6", "visitor", "see best sellers and new products on the home page", "I discover products quickly", "Low", 3],
    ],
  },
  3: {
    title: "Administration",
    stories: [
      ["3.1", "staff member", "search orders and move them to the next step", "customers get them on time", "High", 5],
      ["3.2", "staff member", "change the stock from the list", "the shop never sells what it doesn't have", "High", 3],
      ["3.3", "admin", "add, edit and delete products with photos", "the catalogue stays current", "High", 8],
      ["3.4", "admin", "cancel an order before shipping", "mistakes can be corrected", "High", 3],
      ["3.5", "admin", "see sales by period, product and category", "I can decide what to buy and promote", "Medium", 5],
      ["3.6", "admin", "manage users and their roles", "each person gets only the rights they need", "High", 5],
      ["3.7", "admin", "read who did what, and when", "every change can be explained", "High", 5],
      ["3.8", "admin", "remove an unsuitable review", "the reviews stay useful", "Medium", 2],
    ],
  },
  4: {
    title: "Quality, deployment and monitoring",
    stories: [
      ["4.1", "developer", "run automated tests at every level", "a change can't break the shop unnoticed", "High", 8],
      ["4.2", "developer", "attack and scan the shop", "weaknesses are found before others find them", "High", 5],
      ["4.3", "developer", "start everything with one command", "it runs the same on every computer", "High", 5],
      ["4.4", "owner", "watch the shop on a live dashboard", "I see problems before customers report them", "High", 5],
      ["4.5", "owner", "be warned when something breaks", "I can react quickly", "Medium", 3],
      ["4.6", "developer", "measure speed and behaviour in an outage", "we know the limits of the shop", "Medium", 3],
    ],
  },
};
