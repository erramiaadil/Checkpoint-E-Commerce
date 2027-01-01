import client from "prom-client";

export const registry = new client.Registry();
client.collectDefaultMetrics({ register: registry });

const requestDuration = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "Time taken to answer requests",
  labelNames: ["method", "route", "status"],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
  registers: [registry],
});

export const ordersPlaced = new client.Counter({
  name: "shop_orders_placed_total",
  help: "Orders placed",
  registers: [registry],
});

export const failedLogins = new client.Counter({
  name: "shop_failed_logins_total",
  help: "Sign-ins refused because of a wrong email or password",
  registers: [registry],
});

export const measureRequests = (req, res, next) => {
  const stopTimer = requestDuration.startTimer();
  res.on("finish", () => {
    // "/api/products/:id", not each product's own address. Addresses that
    // don't exist share one name, so scanners can't create endless metrics.
    const route = req.route ? req.baseUrl + req.route.path : "unknown";
    stopTimer({ method: req.method, route, status: res.statusCode });
  });
  next();
};

export const sendMetrics = async (req, res) => {
  res.set("Content-Type", registry.contentType).send(await registry.metrics());
};
