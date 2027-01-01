import { rateLimit } from "express-rate-limit";

// Slows down password guessing: 10 refused attempts a minute per visitor.
// Successful sign-ins don't count, so normal use never reaches the limit.
export const limitSignIns = () =>
  rateLimit({
    windowMs: 60_000,
    limit: 10,
    skipSuccessfulRequests: true,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message: "Too many attempts. Wait a minute and try again." },
  });
