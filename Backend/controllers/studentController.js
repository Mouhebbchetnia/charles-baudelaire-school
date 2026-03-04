const Student = require("../models/Student");
const Class = require("../models/Class");
const User = require("../models/User");
const Teacher = require("../models/teacher");
const mongoose = require("mongoose");

// ===========================================
// 📌 CRÉATION ÉLÈVE
// ===========================================
exports.createStudent = async (req, res) => {
  try {
    const { fullName, class: className, parent, age } = req.body;
    
    if (!fullName || !className || !parent || !age) {
      return res.status(400).json({ message: "Tous les champs sont requis" });
    }
    
    const parentUser = await User.findById(parent);
    if (!parentUser) return res.status(404).json({ message: "Parent non trouvé" });
    
    let classDoc = await Class.findOne({ name: className });
    if (!classDoc) {
      const level = ["PS", "MS", "GS"].includes(className) ? "Maternelle" : "Élémentaire";
      classDoc = await Class.create({ name: className, level });
    }
    
    // Créer l'élève
    const student = await Student.create({
      fullName: fullName.trim(),
      class: classDoc._id,
      parent,
      age: parseInt(age),
      teachers: []
    });

    // Ajouter l'élève dans la classe
    await Class.findByIdAndUpdate(
      classDoc._id,
      { $push: { students: student._id } }
    );

    // ✅ Trouver l'enseignant
    const teacher = await Teacher.findOne({ classes: classDoc._id });

    // ✅ SOLUTION MIRACLE - Gère tous les cas
    if (teacher) {
      // ÉTAPE 1: Normaliser teacher.students en tableau
      let teacherStudents = teacher.students;
      
      if (!teacherStudents) {
        teacherStudents = [];
      } else if (!Array.isArray(teacherStudents)) {
        // Si c'est un ObjectId, on le met dans un tableau
        teacherStudents = [teacherStudents];
      }
      
      // ÉTAPE 2: Ajouter l'élève
      if (!teacherStudents.includes(student._id.toString())) {
        teacherStudents.push(student._id);
        teacher.students = teacherStudents;
        await teacher.save();
      }
      
      // ÉTAPE 3: Ajouter l'enseignant à l'élève
      if (!student.teachers) student.teachers = [];
      if (!student.teachers.includes(teacher._id.toString())) {
        student.teachers.push(teacher._id);
        await student.save();
      }
    }

    const populatedStudent = await Student.findById(student._id)
      .populate("class", "name level")
      .populate("parent", "name email")
      .populate("teachers", "name email");
    
    res.status(201).json(populatedStudent);
    
  } catch (error) {
    console.error("❌ Erreur création élève:", error);
    res.status(500).json({ message: error.message });
  }
};
// ===========================================
// 📌 RÉCUPÉRATION ÉLÈVES
// ===========================================
exports.getAllStudents = async (req, res) => {
  try {
    let query = {};
    
    if (req.user.role === "parent") {
      query = { parent: req.user._id };
    }
    
    if (req.user.role === "teacher") {
      const teacher = await Teacher.findOne({ user: req.user._id });

      if (!teacher || !teacher.classes || teacher.classes.length === 0) {
        return res.json([]);
      }

      query = { class: { $in: teacher.classes } };
    }
    
    const students = await Student.find(query)
      .populate("parent", "name email")
      .populate("class", "name level")
      .populate("teachers", "name email");
    
    res.json(students);
  } catch (error) {
    console.error("❌ Erreur getAllStudents:", error);
    res.status(500).json({ message: error.message });
  }
};

exports.getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate("parent", "name email")
      .populate("class", "name level")
      .populate("teachers", "name email");
    
    if (!student) return res.status(404).json({ message: "Élève non trouvé" });
    
    if (req.user.role === "parent" && student.parent._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Accès non autorisé" });
    }
    
    res.json(student);
  } catch (error) {
    console.error("❌ Erreur getStudentById:", error);
    res.status(500).json({ message: error.message });
  }
};

// ===========================================
// 📌 RELATION AVEC LES ENSEIGNANTS
// ===========================================
exports.getStudentTeachers = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate("teachers", "name email specialite");
    
    if (!student) return res.status(404).json({ message: "Élève non trouvé" });
    res.json(student.teachers || []);
  } catch (error) {
    console.error("❌ Erreur getStudentTeachers:", error);
    res.status(500).json({ message: error.message });
  }
};

// ===========================================
// 📌 MODIFICATION / SUPPRESSION
// ===========================================
exports.updateStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate("parent", "name email")
      .populate("class", "name level")
      .populate("teachers", "name email");
    
    if (!student) return res.status(404).json({ message: "Élève non trouvé" });
    res.json(student);
  } catch (error) {
    console.error("❌ Erreur updateStudent:", error);
    res.status(400).json({ message: error.message });
  }
};

exports.deleteStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ message: "Élève non trouvé" });
    
    await Teacher.updateMany(
      { students: student._id },
      { $pull: { students: student._id } }
    );
    
    res.json({ message: "Élève supprimé avec succès" });
  } catch (error) {
    console.error("❌ Erreur deleteStudent:", error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createStudent: exports.createStudent,
  getAllStudents: exports.getAllStudents,
  getStudentById: exports.getStudentById,
  updateStudent: exports.updateStudent,
  deleteStudent: exports.deleteStudent,
  getStudentTeachers: exports.getStudentTeachers
};