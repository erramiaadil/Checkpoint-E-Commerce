// Applies the saved theme before the first paint, so the page never flashes.
// A file of its own, so the site can refuse every script written inside a page.
try {
  document.documentElement.dataset.theme =
    localStorage.getItem("mui-mode") === "light" ? "light" : "dark";
} catch {
  document.documentElement.dataset.theme = "dark";
}
