# Afterlit

Afterlit is a full-stack online shop built with MongoDB, Express, React and Node (MERN). The name joins "after dark" and "lit", and the design borrows from a photo studio at night: the room is dark, and one lamp shows you the product.

It is a student project for a master's degree. You can browse, order and write reviews as in any shop, but **payments are simulated and nothing is shipped**.

## Features

**Shopping**

- Search with suggestions as you type, plus filters by category, price and stock, sorting and paging
- Product pages with a photo gallery, specifications, customer reviews and related products
- Cart, checkout, order history and order tracking
- Reviews with star ratings, marked when the customer ordered the product
- Light and dark themes, on desktop and phones

**Admin dashboard**

- Sales overview by week, month or year
- Order search and filters, and order steps: processing, shipped, delivered or cancelled
- Products: add, edit and delete, upload photos and change stock from the list
- Lists of reviews and customers

**Behind the scenes**

- The server sets the prices and totals, so changing them in the browser has no effect
- Stock goes down when an order is placed, and goes back up if the order is cancelled
- Passwords are hashed, and admin routes are protected on the server as well as in the interface

## Built with

| Part | Tools |
|---|---|
| Client | React 19, Vite, Material UI, React Router, Axios |
| Server | Node, Express 5, Mongoose, JSON Web Tokens, bcrypt |
| Database | MongoDB (Atlas or local) |

## Getting started

You need [Node.js](https://nodejs.org) 22.12 or later, and a MongoDB database. A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster works.

### 1. Get the code and install it

```bash
git clone https://github.com/erramiaadil/Checkpoint-E-Commerce.git
cd Checkpoint-E-Commerce
npm install
npm install --prefix server
npm install --prefix client
```

### 2. Add your settings

Copy `server/.env.example` to `server/.env`, then fill it in:

| Setting | What it is |
|---|---|
| `PORT` | Port for the API, 5000 by default |
| `NODE_ENV` | `development` on your computer |
| `MONGO_URI` | Address of your MongoDB database |
| `JWT_SECRET` | A long random text used to sign logins |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | The first admin account, used in step 4 |

This command prints a good `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

If the API doesn't run at `http://localhost:5000/api`, also copy `client/.env.example` to `client/.env` and change `VITE_API_URL`.

The `.env` files hold secrets. Git ignores them, so keep it that way.

### 3. Add the sample products

> [!WARNING]
> This command **deletes every product and review** in the database before adding the 7 sample products. Existing orders will point to products that no longer exist. Use it only on a new, empty database.

```bash
npm run data:import --prefix server
```

The star ratings of the sample products are made-up numbers for the demo.

### 4. Create the admin account

```bash
npm run admin:create --prefix server
```

The password needs at least 6 characters. If the email already has an account, that account becomes an admin and keeps its password. Once it's done, you can remove `ADMIN_PASSWORD` from `server/.env`.

### 5. Start the shop

```bash
npm run dev
```

This starts the API and the site together. Open <http://localhost:5173>, and sign in with the admin account to reach the dashboard.

## Commands

Run these from the project folder.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the API and the site, and reloads when the code changes |
| `npm run server` | Starts only the API |
| `npm run client` | Starts only the site |
| `npm run build --prefix client` | Builds the site for production, in `client/dist` |
| `npm run lint --prefix client` | Checks the client code |
| `npm run admin:create --prefix server` | Creates the admin account |
| `npm run data:import --prefix server` | **Deletes all products and reviews**, then adds the sample products |
| `npm run data:destroy --prefix server` | **Deletes all products and reviews** |

## Project structure

```text
client/src/
  api/          Connection to the API
  components/   Parts of the pages
  context/      Shared state: login, cart and categories
  hooks/        Shared logic, such as loading data
  pages/        One file per page
  utils/        Formatting and photo helpers
server/
  config/       Database connection
  controllers/  What each route does
  data/         Sample products
  middleware/   Login checks and error handling
  models/       Database models and their rules
  routes/       API addresses
  utils/        Shared helpers
```

## API

All addresses start with `/api`. "Signed in" routes need an `Authorization: Bearer <token>` header.

| Address | What it's for | Who can use it |
|---|---|---|
| `POST /auth/register`, `POST /auth/login` | Create an account, sign in | Everyone |
| `GET /auth/profile` | Your account | Signed in |
| `GET /products` | Search, filter, sort and page through products | Everyone |
| `GET /products/home`, `/products/categories` | Home page content, category list | Everyone |
| `GET /products/:id`, `/products/:id/related` | One product, similar products | Everyone |
| `POST /products`, `PUT` or `DELETE /products/:id` | Add, edit or delete a product | Admin |
| `PUT /products/:id/stock` | Change the stock | Admin |
| `GET /products/:id/reviews` | Reviews of a product | Everyone |
| `POST /products/:id/reviews` | Write a review, one per product | Signed in |
| `PUT /products/:id/reviews/:reviewId` | Edit a review | Its author |
| `DELETE /products/:id/reviews/:reviewId` | Delete a review | Its author or an admin |
| `POST /cart` | Current prices and stock for a cart | Everyone |
| `POST /orders`, `GET /orders/myorders` | Place an order, list your orders | Signed in |
| `GET /orders/:id` | One order | Its customer or an admin |
| `GET /orders`, `PUT /orders/:id/status` | Search all orders, change an order's step | Admin |
| `GET /images/:id` | An uploaded photo | Everyone |
| `POST /images` | Upload a photo | Admin |
| `GET /reviews`, `/users` | All reviews, all customers | Admin |
| `GET /admin/stats`, `/admin/sales` | Dashboard figures | Admin |
| `GET /health` | Check that the API is running | Everyone |

Product names and photos belong to their owners and are used here only for a demo.
