import { createContext, useContext, useMemo } from "react";
import useApi from "../hooks/useApi";

const CatalogContext = createContext();

const NONE = [];

// The categories, shared by the header, footer and product form
export const CatalogProvider = ({ children }) => {
  const { data, reload } = useApi("/products/categories");

  const value = useMemo(
    () => ({
      categories: data?.inUse ?? NONE, // Those that contain something
      allCategories: data?.all ?? NONE,
      refreshCategories: reload, // Call after changing or deleting a product
    }),
    [data, reload],
  );

  return (
    <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useCatalog = () => useContext(CatalogContext);
