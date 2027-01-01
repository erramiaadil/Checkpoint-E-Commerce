import dotenv from "dotenv";
import mongoose from "mongoose";
import products from "./data/products.js";
import Order from "./models/Order.js";
import Product from "./models/Product.js";
import Review from "./models/Review.js";
import User from "./models/User.js";
import { roundMoney } from "./utils/money.js";

dotenv.config();

// Fills an EMPTY database with products, accounts, orders and reviews for a
// demo or a test. It stops if there is anything in the database already.
const { MONGO_URI, DEMO_PASSWORD } = process.env;
const DAY = 24 * 60 * 60 * 1000;

const ACCOUNTS = [
  { name: "Ada Admin", email: "admin@demo.test", role: "admin" },
  { name: "Sol Staff", email: "staff@demo.test", role: "staff" },
  { name: "Lena Demo", email: "lena@demo.test", role: "customer" },
  { name: "Omar Demo", email: "omar@demo.test", role: "customer" },
  { name: "Mia Demo", email: "mia@demo.test", role: "customer" },
];
const COMMENTS = [
  [5, "Exactly as described, and it arrived well packed."],
  [4, "Very good for the price. I would buy it again."],
  [5, "I use it every day."],
];

const fill = async () => {
  const items = await Product.insertMany(
    products.map((product) => ({ ...product, rating: 0, numReviews: 0 })),
  );
  const users = await User.create(
    ACCOUNTS.map((account) => ({ ...account, password: DEMO_PASSWORD })),
  );
  const customers = users.filter(({ role }) => role === "customer");

  // One order every second day, always the same, so tests can rely on them
  const orders = Array.from({ length: 20 }, (_, i) => {
    const product = items[i % items.length];
    const qty = (i % 2) + 1;
    const placed = new Date(Date.now() - i * 2 * DAY - 60_000);
    const status = ["processing", "shipped"][i] ?? (i === 7 ? "cancelled" : "delivered");
    const itemsPrice = roundMoney(product.price * qty);
    return {
      user: customers[i % customers.length]._id,
      orderItems: [
        {
          product: product._id,
          name: product.name,
          image: product.image,
          price: product.price,
          qty,
        },
      ],
      shippingAddress: {
        address: `${i + 1} Demo Street`,
        city: "Demo City",
        postalCode: "10000",
        country: "Morocco",
      },
      paymentMethod: "Cash on delivery",
      itemsPrice,
      totalPrice: itemsPrice,
      status,
      isDelivered: status === "delivered",
      createdAt: placed,
      updatedAt: placed,
    };
  });
  await Order.insertMany(orders, { timestamps: false });

  for (const [i, [rating, comment]] of COMMENTS.entries()) {
    await Review.create({
      product: items[i]._id,
      user: customers[i]._id,
      rating,
      comment,
      verifiedPurchase: true,
    });
    await Product.updateOne({ _id: items[i]._id }, { $set: { rating, numReviews: 1 } });
  }
  return `${items.length} products, ${users.length} accounts and ${orders.length} orders`;
};

try {
  if (!DEMO_PASSWORD) throw new Error("Set DEMO_PASSWORD first");
  await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 });
  const used =
    (await User.estimatedDocumentCount()) + (await Product.estimatedDocumentCount());
  console.log(
    used ? "The database is not empty, so nothing was added." : `Added ${await fill()}.`,
  );
} catch (error) {
  console.error(`Could not add the demo data: ${error.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
