const express = require("express");
const router = express.Router();
const { loginUser } = require("../Controller/authcontroller");
const usercontrol = require("../Controller/UserController");
const protect = require("../Middilwares/authMiddilware");

// ✅ Login
router.post("/login", loginUser);

// ✅ User management (Admin only)
router.post("/", protect(["Admin"]), usercontrol.addUser);
router.get("/", protect(["Admin"]), usercontrol.getUsers);
router.delete("/:id", protect(["Admin"]), usercontrol.deleteUser);

module.exports = router;
