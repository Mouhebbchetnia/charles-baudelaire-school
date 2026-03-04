const Grade = require("../models/Grade");
const Student = require("../models/Student");

// ===========================================
// 📌 CRÉATION NOTE
// ===========================================
exports.createGrade = async (req, res) => {
  try {
    const { student, subject, note, type, competence, comment, date } = req.body;

    if (!student || !subject || note === undefined) {
      return res.status(400).json({ message: "Champs obligatoires manquants" });
    }

    if (note < 0 || note > 20) {
      return res.status(400).json({ message: "Note invalide (0-20)" });
    }

    const studentDoc = await Student.findById(student);
    if (!studentDoc) return res.status(404).json({ message: "Élève non trouvé" });

    let level = "Non acquis";
    if (note >= 16) level = "Très bien acquis";
    else if (note >= 12) level = "Acquis";
    else if (note >= 8) level = "En cours d'acquisition";

    const grade = await Grade.create({
      student,
      teacher: req.user._id,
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
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ===========================================
// 📌 RÉCUPÉRATION NOTES
// ===========================================
exports.getAllGrades = async (req, res) => {
  try {
    if (!["admin", "teacher"].includes(req.user.role)) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    let query = {};
    if (req.user.role === "teacher") {
      query.teacher = req.user._id;
    }

    const grades = await Grade.find(query)
      .populate("student", "fullName")
      .populate("teacher", "name")
      .populate("class", "name")
      .sort({ date: -1 });

    res.json(grades);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getGradesByStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.studentId).populate("parent");
    if (!student) return res.status(404).json({ message: "Élève non trouvé" });

    if (req.user.role === "parent" && 
        student.parent._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const grades = await Grade.find({ 
      student: student._id,
      isVisible: true 
    })
      .populate("teacher", "name")
      .sort({ date: -1 });

    res.json(grades);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteGrade = async (req, res) => {
  try {
    if (!["admin", "teacher"].includes(req.user.role)) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const grade = await Grade.findById(req.params.id);
    if (!grade) return res.status(404).json({ message: "Note non trouvée" });

    if (req.user.role === "teacher" && 
        grade.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Non autorisé" });
    }

    await grade.deleteOne();
    res.json({ message: "Note supprimée avec succès" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createGrade: exports.createGrade,
  getAllGrades: exports.getAllGrades,
  getGradesByStudent: exports.getGradesByStudent,
  deleteGrade: exports.deleteGrade
};