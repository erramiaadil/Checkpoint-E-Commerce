import EmptyState from "../components/EmptyState";
import usePageTitle from "../hooks/usePageTitle";

export default function NotFoundPage() {
  usePageTitle("Page not found");

  return (
    <EmptyState
      title="We can't find that page"
      text="The link may be out of date, or the address may have a typo."
      actionLabel="Browse products"
      actionTo="/?category=All"
    />
  );
}
