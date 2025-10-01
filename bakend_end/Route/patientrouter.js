const express = require("express");
const router = express.Router();
const patientController = require("../Controller/patientController");
const protect = require("../Middilwares/authMiddilware");

// ✅ Patient section
router.post("/", protect(["Admin", "Receptionist"]), patientController.createPatient);
router.get("/", protect(["Admin", "Receptionist", "Doctor"]), patientController.getPatients);
router.get("/:id", protect(["Admin", "Receptionist", "Doctor"]), patientController.getPatientById);
router.put("/:id", protect(["Admin", "Receptionist"]), patientController.updatePatient);
router.delete("/:id", protect(["Admin"]), patientController.deletePatient);

module.exports = router;
