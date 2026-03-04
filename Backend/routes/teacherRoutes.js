const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");

const Teacher = require("../models/teacher");
const Student = require("../models/Student");
const Grade = require("../models/Grade");
const Class = require("../models/Class");


// =====================================================
// 👨‍🏫 PROFIL ENSEIGNANT (SANS CRÉATION AUTO)
// =====================================================
router.get("/me", auth, async (req, res) => {
  try {
    console.log("👤 Enseignant connecté:", req.user.email);

    const teacher = await Teacher.findOne({ user: req.user._id })
      .populate("classes", "name level")
      .populate({
        path: "students",
        populate: { path: "class", select: "name level" }
      });

    if (!teacher) {
      return res.status(404).json({
        message: "Profil enseignant non trouvé. Contactez l'admin."
      });
    }

    console.log(`✅ Enseignant trouvé: ${teacher.name}`);
    console.log(`📚 Classes: ${teacher.classes?.length || 0}`);
    console.log(`👥 Élèves: ${teacher.students?.length || 0}`);

    res.json(teacher);

  } catch (err) {
    console.error("❌ Erreur getProfile:", err);
    res.status(500).json({ message: err.message });
  }
});


// =====================================================
// 📋 LISTE DE TOUS LES ENSEIGNANTS (POUR ADMIN)
// =====================================================
router.get("/", auth, async (req, res) => {
  try {
    // Vérifier que l'utilisateur est admin
    if (req.user.role !== "admin") {
      return res.status(403).json({ 
        message: "Accès refusé. Admin uniquement." 
      });
    }

    const teachers = await Teacher.find()
      .populate("user", "name email")
      .populate("classes", "name level")
      .populate("students", "fullName age");

    console.log(`✅ ${teachers.length} enseignants trouvés`);
    res.json(teachers);
    
  } catch (err) {
    console.error("❌ Erreur récupération enseignants:", err);
    res.status(500).json({ message: err.message });
  }
});

// =====================================================
// 📚 CLASSES DE L'ENSEIGNANT
// =====================================================
router.get("/me/classes", auth, async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user._id })
      .populate("classes", "name level");

    if (!teacher) {
      return res.status(404).json({ message: "Enseignant non trouvé" });
    }

    console.log(`📚 Classes trouvées: ${teacher.classes.length}`);
    res.json(teacher.classes);

  } catch (err) {
    console.error("❌ Erreur classes:", err);
    res.status(500).json({ message: err.message });
  }
});


// =====================================================
// 👨‍🎓 ÉLÈVES D'UNE CLASSE
// =====================================================
router.get("/classes/:classId/students", auth, async (req, res) => {
  try {
    const { classId } = req.params;

    console.log(`🔍 Recherche élèves pour classe: ${classId}`);

    const students = await Student.find({ class: classId })
      .populate("parent", "name email")
      .populate("class", "name level")
      .sort("fullName");

    console.log(`✅ ${students.length} élèves trouvés`);
    res.json(students);

  } catch (err) {
    console.error("❌ Erreur students:", err);
    res.status(500).json({ message: err.message });
  }
});


// =====================================================
// 📝 NOTES D'UNE CLASSE
// =====================================================
router.get("/classes/:classId/grades", auth, async (req, res) => {
  try {
    const { classId } = req.params;

    const grades = await Grade.find({ class: classId })
      .populate("student", "fullName")
      .populate("teacher", "name")
      .sort({ date: -1 });

    res.json(grades);

  } catch (err) {
    console.error("❌ Erreur grades:", err);
    res.status(500).json({ message: err.message });
  }
});


// =====================================================
// ➕ AJOUTER UNE NOTE
// =====================================================
router.post("/grades", auth, async (req, res) => {
  try {
    const { student, subject, note, type, competence, comment, date } = req.body;

    if (!student || !subject || note === undefined) {
      return res.status(400).json({
        message: "Champs obligatoires manquants"
      });
    }

    const teacher = await Teacher.findOne({ user: req.user._id });
    if (!teacher) {
      return res.status(404).json({ message: "Enseignant non trouvé" });
    }

    const studentDoc = await Student.findById(student);
    if (!studentDoc) {
      return res.status(404).json({ message: "Élève non trouvé" });
    }

    let level = "Non acquis";
    if (note >= 16) level = "Très bien acquis";
    else if (note >= 12) level = "Acquis";
    else if (note >= 8) level = "En cours d'acquisition";

    const grade = await Grade.create({
      student,
      teacher: teacher._id,
      class: studentDoc.class,
      subject,
      note,
      type: type || "Contrôle",
      competence: competence || "",
      level,
      comment: comment || "",
      date: date || new Date(),
      isVisible: true
    });

    const populated = await Grade.findById(grade._id)
      .populate("student", "fullName")
      .populate("teacher", "name");

    res.status(201).json(populated);

  } catch (err) {
    console.error("❌ Erreur addGrade:", err);
    res.status(500).json({ message: err.message });
  }
});


// =====================================================
// ❌ SUPPRIMER UNE NOTE
// =====================================================
router.delete("/grades/:id", auth, async (req, res) => {
  try {
    const grade = await Grade.findById(req.params.id);
    if (!grade) {
      return res.status(404).json({ message: "Note non trouvée" });
    }

    const teacher = await Teacher.findOne({ user: req.user._id });

    if (
      grade.teacher.toString() !== teacher._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ message: "Non autorisé" });
    }

    await grade.deleteOne();

    res.json({ message: "Note supprimée" });

  } catch (err) {
    console.error("❌ Erreur deleteGrade:", err);
    res.status(500).json({ message: err.message });
  }
});


// =====================================================
// 🔗 ASSIGNER UNE CLASSE À L'ENSEIGNANT
// =====================================================
router.post("/assign-class/:classId", auth, async (req, res) => {
  try {
    const { classId } = req.params;

    const teacher = await Teacher.findOne({ user: req.user._id });
    if (!teacher) {
      return res.status(404).json({ message: "Enseignant non trouvé" });
    }

    if (!teacher.classes.includes(classId)) {
      teacher.classes.push(classId);
      await teacher.save();
    }

    await Class.findByIdAndUpdate(classId, {
      teacher: teacher._id
    });

    res.json({ message: "Classe assignée avec succès" });

  } catch (err) {
    console.error("❌ Erreur assign-class:", err);
    res.status(500).json({ message: err.message });
  }
});


module.exports = router;