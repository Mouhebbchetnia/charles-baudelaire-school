const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const gradeController = require("../controllers/gradeController");

// ===========================================
// 📌 NOTES
// ===========================================
router.get("/", auth, gradeController.getAllGrades);
router.post("/", auth, gradeController.createGrade);
router.get("/student/:studentId", auth, gradeController.getGradesByStudent);
router.delete("/:id", auth, gradeController.deleteGrade);

module.exports = router;