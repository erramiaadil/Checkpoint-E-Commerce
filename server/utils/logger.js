import { randomUUID } from "node:crypto";
import pino from "pino";
import pinoHttp from "pino-http";

// Logs go to the screen, and also to Loki (read in Grafana) if it has an address
const targets = [{ target: "pino/file", options: { destination: 1 } }];
if (process.env.LOKI_URL) {
  targets.push({
    target: "pino-loki",
    options: {
      host: process.env.LOKI_URL,
      labels: { app: "afterlit-api" },
      batching: { interval: 2 },
    },
  });
}

export const logger = pino({
  level: process.env.LOG_LEVEL || "info",
  transport: { targets },
});

// One line per request. Only these fields are logged, so passwords, tokens
// and addresses never are.
export const logRequests = pinoHttp({
  logger,
  genReqId: () => randomUUID(),
  autoLogging: {
    ignore: (req) => ["/metrics", "/api/health", "/api/ready"].includes(req.url),
  },
  customLogLevel: (req, res, error) => {
    if (error || res.statusCode >= 500) return "error";
    return res.statusCode >= 400 ? "warn" : "info";
  },
  serializers: {
    req: ({ id, method, url }) => ({ id, method, path: url.split("?")[0] }),
    res: ({ statusCode }) => ({ statusCode }),
  },
});
