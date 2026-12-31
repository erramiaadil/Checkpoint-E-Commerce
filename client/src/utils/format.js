const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

// A dash stands for a price that isn't known yet
export const formatPrice = (amount) =>
  amount == null ? "–" : currency.format(Number(amount) || 0);

export const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export const shortId = (id) => `#${id.slice(-8).toUpperCase()}`;

export const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

export const getErrorMessage = (err, fallback) =>
  err.response?.data?.message || fallback;
