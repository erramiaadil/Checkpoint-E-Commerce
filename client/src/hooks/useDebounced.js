import { useEffect, useState } from "react";

// Gives the value once it has stopped changing, so typing doesn't send a
// request for every letter
export default function useDebounced(value, delay = 300) {
  const [settled, setSettled] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return settled;
}
