// Helpers for reading search and filter values from a web address

// A repeated value (?a=1&a=2) arrives as a list, so accept only plain text
export const readText = (value) =>
  typeof value === "string" ? value.trim() : "";

export const readNumber = (value, fallback) => {
  const number = Number(value);
  return readText(value) === "" || !Number.isFinite(number) ? fallback : number;
};

// Matches text anywhere, ignoring capitals. Special characters are escaped,
// so searching for "(" or ".*" looks for exactly that.
export const contains = (text) => ({
  $regex: text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
  $options: "i",
});

// Days start at a different moment in each time zone, so the browser sends its own
export const readTimeZone = (value) => {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: readText(value) || "UTC",
    }).resolvedOptions().timeZone;
  } catch {
    return "UTC";
  }
};
