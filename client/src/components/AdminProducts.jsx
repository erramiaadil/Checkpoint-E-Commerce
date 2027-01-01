import {
  Box,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import useApi from "../hooks/useApi";
import { formatPrice, getErrorMessage } from "../utils/format";
import { isAdmin } from "../utils/roles";
import AdminList from "./AdminList";
import ConfirmDialog from "./ConfirmDialog";
import ProductFormDialog from "./ProductFormDialog";
import ProductThumb from "./ProductThumb";
import StockEditor from "./StockEditor";

// onChanged runs after a product or its stock has changed
export default function AdminProducts({ onChanged, onError }) {
  const canEdit = isAdmin(useAuth().user); // Staff only change the stock
  const [page, setPage] = useState(1);
  const list = useApi(
    "/products",
    { sort: "stockLow", limit: 20, page },
    "We couldn't load the products.",
  );
  const [toEdit, setToEdit] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Changes the row where it is. Loading the list again would sort it by the
  // new stock, and the row would jump away.
  const handleStock = (updated) => {
    list.setData((data) => ({
      ...data,
      items: data.items.map((p) => (p._id === updated._id ? updated : p)),
    }));
    onChanged();
  };

  const handleSaved = () => {
    setToEdit(null);
    list.reload();
    onChanged();
  };

  const handleDelete = async () => {
    onError("");
    setDeleting(true);
    try {
      await axiosClient.delete(`/products/${toDelete._id}`);
      list.reload();
      onChanged();
    } catch (err) {
      onError(getErrorMessage(err, "We couldn't delete this product."));
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  };

  return (
    <>
      <AdminList
        list={list}
        emptyText="No products yet. Add your first one to open the shop."
        onPage={setPage}
      >
        {(products) => (
          <TableContainer>
            <Table sx={{ minWidth: 720 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Product</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell align="right">Price</TableCell>
                  <TableCell>Stock</TableCell>
                  {canEdit && <TableCell align="right">Actions</TableCell>}
                </TableRow>
              </TableHead>
              <TableBody>
                {products.map((product) => (
                  <TableRow key={product._id} hover>
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <ProductThumb src={product.image} size={48} />
                        <Box
                          component={Link}
                          to={`/product/${product._id}`}
                          sx={{
                            color: "inherit",
                            fontWeight: 600,
                            textDecoration: "none",
                            "&:hover": { textDecoration: "underline" },
                          }}
                        >
                          {product.name}
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>{product.category}</TableCell>
                    <TableCell align="right">
                      {formatPrice(product.price)}
                    </TableCell>
                    <TableCell>
                      <StockEditor
                        product={product}
                        onUpdated={handleStock}
                        onError={onError}
                      />
                    </TableCell>
                    {canEdit && (
                      <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>
                        <Button
                          size="small"
                          aria-label={`Edit ${product.name}`}
                          onClick={() => setToEdit(product)}
                        >
                          Edit
                        </Button>
                        <Button
                          size="small"
                          color="error"
                          aria-label={`Delete ${product.name}`}
                          onClick={() => setToDelete(product)}
                        >
                          Delete
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </AdminList>

      {toEdit && (
        <ProductFormDialog
          product={toEdit}
          onClose={() => setToEdit(null)}
          onSaved={handleSaved}
        />
      )}
      {toDelete && (
        <ConfirmDialog
          title="Delete product?"
          text={`${toDelete.name} will be removed from the shop. This can't be undone.`}
          confirmLabel="Delete"
          working={deleting}
          onConfirm={handleDelete}
          onClose={() => setToDelete(null)}
        />
      )}
    </>
  );
}
