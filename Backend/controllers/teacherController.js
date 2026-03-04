const Teacher = require("../models/teacher");
const User = require("../models/User");
const Student = require("../models/Student");
const Grade = require("../models/Grade");
const Class = require("../models/Class");
const bcrypt = require("bcryptjs");

// ===========================================
// 📌 PROFIL ENSEIGNANT (CORRIGÉ)
// ===========================================
exports.getProfile = async (req, res) => {
  try {
    if (!["teacher", "admin"].includes(req.user.role)) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    // ✅ Récupérer l'enseignant avec ses classes
    let teacher = await Teacher.findOne({ user: req.user._id })
      .populate("classes", "name level");

    if (!teacher) {
      teacher = await Teacher.create({
        user: req.user._id,
        name: req.user.name,
        email: req.user.email,
        classes: [],
        students: []
      });
    }

    // ✅ Récupérer TOUS les élèves des classes de l'enseignant
    const classIds = teacher.classes.map(c => c._id);
    const students = await Student.find({ 
      class: { $in: classIds } 
    })
      .populate("parent", "name email")
      .populate("class", "name level")
      .sort("fullName");

    // ✅ Retourner l'enseignant avec ses élèves
    const teacherWithStudents = {
      ...teacher.toObject(),
      students: students
    };

    console.log(`✅ Enseignant: ${teacher.name}`);
    console.log(`📚 Classes: ${teacher.classes.length}`);
    console.log(`👥 Élèves trouvés: ${students.length}`);

    res.json(teacherWithStudents);

  } catch (err) {
    console.error("❌ Erreur getProfile:", err);
    res.status(500).json({ message: err.message });
  }
};

// ===========================================
// 📌 GESTION DES CLASSES
// ===========================================
exports.getMyClasses = async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user._id })
      .populate("classes", "name level");
    
    res.json(teacher?.classes || []);
  } catch (err) {
    console.error("❌ Erreur getMyClasses:", err);
    res.status(500).json({ message: err.message });
  }
};

exports.assignClass = async (req, res) => {
  try {
    const { classId } = req.params;

    const teacher = await Teacher.findOne({ user: req.user._id });
    if (!teacher) return res.status(404).json({ message: "Enseignant non trouvé" });

    const classDoc = await Class.findById(classId);
    if (!classDoc) return res.status(404).json({ message: "Classe non trouvée" });

    // ✅ Ajouter la classe au teacher
    if (!teacher.classes.includes(classId)) {
      teacher.classes.push(classId);
      await teacher.save();
    }

    // ✅ Ajouter le teacher dans la classe
    classDoc.teacher = teacher._id;
    await classDoc.save();

    res.json({ message: "Classe assignée avec succès" });

  } catch (err) {
    console.error("❌ Erreur assignClass:", err);
    res.status(500).json({ message: err.message });
  }
};

// ===========================================
// 📌 GESTION DES ÉLÈVES
// ===========================================
exports.getMyStudents = async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ user: req.user._id });

    if (!teacher || !teacher.classes || teacher.classes.length === 0) {
      return res.json([]);
    }

    // ✅ Récupérer les élèves des classes de l'enseignant
    const students = await Student.find({ 
      class: { $in: teacher.classes } 
    })
      .populate("parent", "name email")
      .populate("class", "name level")
      .sort("fullName");
    
    res.json(students);
  } catch (err) {
    console.error("❌ Erreur getMyStudents:", err);
    res.status(500).json({ message: err.message });
  }
};

exports.assignStudent = async (req, res) => {
  try {
    const { studentId } = req.params;
    
    const teacher = await Teacher.findOne({ user: req.user._id });
    if (!teacher) return res.status(404).json({ message: "Enseignant non trouvé" });
    
    const student = await Student.findById(studentId);
    if (!student) return res.status(404).json({ message: "Élève non trouvé" });
    
    // ✅ Ajouter l'élève à l'enseignant
    if (!teacher.students) teacher.students = [];
    if (!teacher.students.includes(studentId)) {
      teacher.students.push(studentId);
      await teacher.save();
    }
    
    // ✅ Ajouter l'enseignant à l'élève
    if (!student.teachers) student.teachers = [];
    if (!student.teachers.includes(teacher._id)) {
      student.teachers.push(teacher._id);
      await student.save();
    }
    
    res.json({ 
      message: "Élève assigné avec succès",
      student: studentId
    });
  } catch (err) {
    console.error("❌ Erreur assignStudent:", err);
    res.status(500).json({ message: err.message });
  }
};

// ===========================================
// 📌 GESTION DES NOTES
// ===========================================
exports.addGrade = async (req, res) => {
  try {
    const { studentId, subject, note, type, competence, comment, date } = req.body;

    if (!studentId || !subject || note === undefined) {
      return res.status(400).json({ message: "Champs obligatoires manquants" });
    }

    if (note < 0 || note > 20) {
      return res.status(400).json({ message: "Note invalide (0-20)" });
    }

    const student = await Student.findById(studentId);
    if (!student) return res.status(404).json({ message: "Élève non trouvé" });

    const teacher = await Teacher.findOne({ user: req.user._id });
    if (!teacher) return res.status(404).json({ message: "Enseignant non trouvé" });

    // ✅ Déterminer le niveau
    let level = "Non acquis";
    if (note >= 16) level = "Très bien acquis";
    else if (note >= 12) level = "Acquis";
    else if (note >= 8) level = "En cours d'acquisition";

    const grade = await Grade.create({
      student: studentId,
      teacher: req.user._id,
      class: student.class,
      subject,
      note,
      type: type || "Contrôle",
      competence: competence || "",
      level,
      comment: comment || "",
      date: date || new Date(),
      isVisible: true
    });

    const populatedGrade = await Grade.findById(grade._id)
      .populate("student", "fullName")
      .populate("teacher", "name");

    res.status(201).json(populatedGrade);
  } catch (err) {
    console.error("❌ Erreur addGrade:", err);
    res.status(500).json({ message: err.message });
  }
};

exports.getMyGrades = async (req, res) => {
  try {
    const grades = await Grade.find({ teacher: req.user._id })
      .populate("student", "fullName")
      .populate("class", "name")
      .sort({ date: -1 });
    
    res.json(grades);
  } catch (err) {
    console.error("❌ Erreur getMyGrades:", err);
    res.status(500).json({ message: err.message });
  }
};

// ===========================================
// 📌 ADMIN
// ===========================================
exports.getAllTeachers = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin uniquement" });
    }
    
    const teachers = await Teacher.find()
      .populate("user", "name email")
      .populate("classes", "name level")
      .populate("students", "fullName age");
    
    res.json(teachers);
  } catch (err) {
    console.error("❌ Erreur getAllTeachers:", err);
    res.status(500).json({ message: err.message });
  }
};

exports.createTeacher = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin uniquement" });
    }

    const { name, email, specialite, classId } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: "Champs requis manquants" });
    }

    if (await User.findOne({ email })) {
      return res.status(400).json({ message: "Email déjà utilisé" });
    }

    const password = Math.random().toString(36).slice(-10);
    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashed,
      role: "teacher"
    });

    const teacher = await Teacher.create({
      user: user._id,
      name,
      email,
      specialite: specialite || "Français",
      classes: classId ? [classId] : [],
      students: []
    });

    // ✅ Mettre le teacher dans la classe
    if (classId) {
      await Class.findByIdAndUpdate(
        classId,
        { teacher: teacher._id }
      );
    }

    res.status(201).json({
      teacher,
      temporaryPassword: password
    });

  } catch (err) {
    console.error("❌ Erreur createTeacher:", err);
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getProfile: exports.getProfile,
  getMyClasses: exports.getMyClasses,
  assignClass: exports.assignClass,
  getMyStudents: exports.getMyStudents,
  assignStudent: exports.assignStudent,
  addGrade: exports.addGrade,
  getMyGrades: exports.getMyGrades,
  getAllTeachers: exports.getAllTeachers,
  createTeacher: exports.createTeacher
};