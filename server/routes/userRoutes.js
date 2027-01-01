import express from "express";
import { deleteUser, getUsers, updateRole } from "../controllers/userController.js";
import { adminOnly, protect } from "../middleware/authMiddleware.js";
import { checkId } from "../middleware/inputMiddleware.js";

const router = express.Router();
router.param("id", checkId);

router.get("/", protect, adminOnly, getUsers);
router.put("/:id/role", protect, adminOnly, updateRole);
router.delete("/:id", protect, adminOnly, deleteUser);

export default router;
