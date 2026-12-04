const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const { getAllRoles,createRole,updateRole,deleteRole,assignRole } = require("../controllers/roleController");

router.get(
  "/",
  authMiddleware,
  authorizeRoles("super_admin"),
  getAllRoles
);

router.post(
  "/",
  authMiddleware,
  authorizeRoles("super_admin"),
  createRole
);

router.put(
  "/:id",
  authMiddleware,
  authorizeRoles("super_admin"),
  updateRole
);

router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles("super_admin"),
  deleteRole
);

router.put(
  "/assign/:userId",
  authMiddleware,
  authorizeRoles("super_admin"),
  assignRole
);

module.exports = router;