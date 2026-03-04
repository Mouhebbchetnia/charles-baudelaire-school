const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const isAdmin = require("../middleware/isAdmin");
const studentController = require("../controllers/studentController");

// ===========================================
// 📌 CRUD ÉLÈVES
// ===========================================
router.get("/", auth, studentController.getAllStudents);
router.get("/:id", auth, studentController.getStudentById);
router.post("/", auth, isAdmin, studentController.createStudent);
router.put("/:id", auth, isAdmin, studentController.updateStudent);
router.delete("/:id", auth, isAdmin, studentController.deleteStudent);

// ===========================================
// 📌 RELATION AVEC LES ENSEIGNANTS
// ===========================================
router.get("/:id/teachers", auth, studentController.getStudentTeachers);

module.exports = router;