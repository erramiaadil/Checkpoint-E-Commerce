import { useCallback, useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import { getErrorMessage } from "../utils/format";

// Loads `path` with `params` from the API, and again whenever they change.
// The previous data stays available while new data loads, so lists don't flash.
// Nothing is loaded while `path` is null.
export default function useApi(path, params = {}, errorText) {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value),
  ).toString();
  const url = path && query ? `${path}?${query}` : path;

  const [version, setVersion] = useState(0);
  const [state, setState] = useState({ data: null, error: "", request: null });
  const request = `${version} ${url}`;

  useEffect(() => {
    if (!url) return;
    let active = true; // Ignore answers to requests that are out of date
    axiosClient
      .get(url)
      .then(({ data }) => active && setState({ data, error: "", request }))
      .catch(
        (err) =>
          active &&
          setState((prev) => ({
            ...prev,
            error: getErrorMessage(
              err,
              errorText ?? "We couldn't load this. Please try again.",
            ),
            request,
          })),
      );
    return () => {
      active = false;
    };
  }, [url, request, errorText]);

  const reload = useCallback(() => setVersion((n) => n + 1), []);
  const setData = useCallback(
    (change) => setState((prev) => ({ ...prev, data: change(prev.data) })),
    [],
  );

  return {
    data: state.data,
    error: state.error,
    loading: state.request !== request,
    reload,
    setData,
  };
}
