import SearchIcon from "@mui/icons-material/Search";
import {
  Autocomplete,
  Box,
  IconButton,
  InputBase,
  Typography,
} from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import useApi from "../hooks/useApi";
import useDebounced from "../hooks/useDebounced";
import { formatPrice } from "../utils/format";
import ProductThumb from "./ProductThumb";

const DELAY = 300; // Wait for a pause in typing, not for every letter
const SUGGESTIONS = 5;
const SEE_ALL = "see-all";

const NONE = [];

// `keyword` is the search currently shown on the page. With `suggest`, typing
// lists a few matching products under the box. Without it, typing searches
// straight away, for pages that already show the results.
export default function SearchForm({ keyword, suggest, onSearch }) {
  const navigate = useNavigate();
  const [term, setTerm] = useState(keyword);
  const [sent, setSent] = useState(keyword); // The last search made from here
  const [shown, setShown] = useState(keyword);
  const timer = useRef(null);

  // The search also changes from outside, such as with Back or Clear filters.
  // Answers to our own searches are ignored, so they never undo newer typing.
  if (keyword !== shown) {
    setShown(keyword);
    if (keyword !== sent) {
      setSent(keyword);
      setTerm(keyword);
    }
  }

  const typed = term.trim();
  const settled = useDebounced(typed, DELAY);
  const wanted = suggest && typed && settled;
  const { data } = useApi(wanted ? "/products" : null, {
    keyword: settled,
    limit: SUGGESTIONS,
  });
  const found = wanted && data ? data.items : NONE;
  const options =
    found.length > 0 && data.total > found.length
      ? [...found, { _id: SEE_ALL, name: typed, total: data.total }]
      : found;

  // A filter may be chosen during the delay, so always use the latest onSearch
  const latestSearch = useRef(onSearch);
  useEffect(() => {
    latestSearch.current = onSearch;
  }, [onSearch]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const search = (text) => {
    clearTimeout(timer.current);
    const next = text.trim();
    if (next === sent) return;
    setSent(next);
    latestSearch.current(next);
  };

  const handleType = (e, value, reason) => {
    if (reason !== "input") return; // Choosing an option is handled below
    setTerm(value);
    clearTimeout(timer.current);
    if (!suggest) timer.current = setTimeout(() => search(value), DELAY);
  };

  const handleChoose = (e, option) => {
    if (typeof option === "string") return; // Enter: the form handles it
    if (option._id === SEE_ALL) {
      search(term);
    } else {
      setTerm("");
      navigate(`/product/${option._id}`);
    }
  };

  // Enter and the search button don't wait
  const handleSubmit = (e) => {
    e.preventDefault();
    search(term);
  };

  return (
    <Autocomplete
      freeSolo
      disableClearable
      value={null}
      inputValue={term}
      onInputChange={handleType}
      onChange={handleChoose}
      options={options}
      filterOptions={(all) => all} // The server has already searched
      getOptionLabel={(option) => option?.name ?? option ?? ""}
      getOptionKey={(option) => option._id ?? option}
      renderInput={(params) => (
        <Box
          ref={params.slotProps.input.ref}
          component="form"
          role="search"
          onSubmit={handleSubmit}
          sx={{
            display: "flex",
            width: "100%",
            bgcolor: "surface.main",
            borderRadius: 1,
            border: 1,
            borderColor: "transparent",
            "&:focus-within": { borderColor: "primary.main" },
          }}
        >
          <InputBase
            id={params.id}
            fullWidth
            placeholder="Search products"
            // Not slotProps.input: InputBase ignores event handlers in there
            inputProps={{
              ...params.slotProps.htmlInput,
              "aria-label": "Search products",
            }}
            sx={{ pl: 2, height: 44 }}
          />
          <IconButton type="submit" aria-label="Search" sx={{ borderRadius: 1 }}>
            <SearchIcon />
          </IconButton>
        </Box>
      )}
      renderOption={({ key, ...props }, option) =>
        option._id === SEE_ALL ? (
          <Box
            component="li"
            key={key}
            {...props}
            sx={{ borderTop: 1, borderColor: "divider", fontWeight: 600 }}
          >
            See all {option.total} results
          </Box>
        ) : (
          <Box component="li" key={key} {...props} sx={{ gap: 1.5 }}>
            <ProductThumb src={option.image} size={44} />
            <Typography sx={{ flexGrow: 1, minWidth: 0 }}>
              {option.name}
            </Typography>
            <Typography sx={{ fontWeight: 700 }}>
              {formatPrice(option.price)}
            </Typography>
          </Box>
        )
      }
      slotProps={{ listbox: { sx: { maxHeight: "min(420px, 60vh)" } } }}
    />
  );
}
