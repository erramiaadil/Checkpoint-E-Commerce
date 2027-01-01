import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
  useState,
} from "react";
import axiosClient from "../api/axiosClient";

const CartContext = createContext();

// Never let a line exceed the stock we know about
const limitQty = (item, qty) =>
  Math.max(1, Math.min(qty, item.stock ?? Infinity));

const cartReducer = (state, action) => {
  switch (action.type) {
    case "ADD_ITEM": {
      const item = action.payload;
      const existItem = state.find((x) => x._id === item._id);
      if (existItem) {
        return state.map((x) =>
          x._id === existItem._id
            ? { ...item, qty: limitQty(item, x.qty + item.qty) }
            : x,
        );
      }
      return [...state, { ...item, qty: limitQty(item, item.qty) }];
    }
    case "REMOVE_ITEM":
      return state.filter((x) => x._id !== action.payload);
    case "UPDATE_QTY":
      return state.map((x) =>
        x._id === action.payload.id
          ? { ...x, qty: limitQty(x, action.payload.qty) }
          : x,
      );
    case "SET_ITEMS":
      return action.payload;
    case "CLEAR_CART":
      return [];
    default:
      return state;
  }
};

export const CartProvider = ({ children }) => {
  const [cart, dispatch] = useReducer(
    cartReducer,
    JSON.parse(localStorage.getItem("cartItems")) || [],
  );

  useEffect(() => {
    localStorage.setItem("cartItems", JSON.stringify(cart));
  }, [cart]);

  const [drawerOpen, setDrawerOpen] = useState(false);

  // The browser only remembers what was chosen. Names, prices, stock and totals
  // come from the server, so the cart shows what checkout will charge.
  const [totalPrice, setTotalPrice] = useState(null); // null when not known
  const [priceVersion, setPriceVersion] = useState(0);
  const refreshPrices = useCallback(() => setPriceVersion((n) => n + 1), []);
  const chosen = JSON.stringify(cart.map(({ _id, qty }) => ({ _id, qty })));

  useEffect(() => {
    if (chosen === "[]") return;
    let active = true; // Ignore answers for a cart that has changed since
    axiosClient
      .post("/cart", { items: JSON.parse(chosen) })
      .then(({ data }) => {
        if (!active) return;
        dispatch({ type: "SET_ITEMS", payload: data.items });
        setTotalPrice(data.totalPrice);
      })
      .catch(() => active && setTotalPrice(null));
    return () => {
      active = false;
    };
  }, [chosen, priceVersion]);

  const addToCart = (product, qty = 1) => {
    dispatch({ type: "ADD_ITEM", payload: { ...product, qty } });
    setDrawerOpen(true);
  };
  const removeFromCart = (id) => dispatch({ type: "REMOVE_ITEM", payload: id });
  const updateQty = (id, qty) =>
    dispatch({ type: "UPDATE_QTY", payload: { id, qty } });
  const clearCart = () => dispatch({ type: "CLEAR_CART" });

  const totalItems = cart.reduce((acc, item) => acc + item.qty, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQty,
        clearCart,
        totalItems,
        // A line that was just added has no price from the server yet
        totalPrice: cart.some((item) => item.lineTotal == null)
          ? null
          : totalPrice,
        refreshPrices,
        drawerOpen,
        setDrawerOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => useContext(CartContext);
