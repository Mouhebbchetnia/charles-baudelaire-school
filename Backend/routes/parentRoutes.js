const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const parentController = require("../controllers/parentController");

// ===========================================
// 📌 PARENT
// ===========================================
router.get("/dashboard", auth, parentController.getDashboard);
router.get("/children", auth, parentController.getChildren);
router.get("/children/:studentId/grades", auth, parentController.getChildGrades);

module.exports = router;