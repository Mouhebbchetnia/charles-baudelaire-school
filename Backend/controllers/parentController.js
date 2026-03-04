const Student = require("../models/Student");
const Grade = require("../models/Grade");

// ===========================================
// 📌 PARENT - VOIR SES ENFANTS ET LEURS NOTES
// ===========================================
exports.getDashboard = async (req, res) => {
  try {
    if (req.user.role !== "parent") {
      return res.status(403).json({ message: "Accès réservé aux parents" });
    }
    
    // ✅ Récupérer tous les enfants du parent
    const children = await Student.find({ parent: req.user._id })
      .populate("class", "name level")
      .populate("teachers", "name email specialite");
    
    // ✅ Récupérer les notes de tous les enfants
    const childrenIds = children.map(child => child._id);
    const grades = await Grade.find({ 
      student: { $in: childrenIds },
      isVisible: true 
    })
      .populate("student", "fullName")
      .populate("teacher", "name")
      .sort({ date: -1 });
    
    // ✅ Statistiques
    const stats = {
      totalChildren: children.length,
      totalGrades: grades.length,
      averageGrade: grades.length > 0 
        ? (grades.reduce((sum, g) => sum + g.note, 0) / grades.length).toFixed(1)
        : "0.0"
    };
    
    res.json({
      parent: {
        name: req.user.name,
        email: req.user.email
      },
      children,
      grades,
      stats
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getChildren = async (req, res) => {
  try {
    if (req.user.role !== "parent") {
      return res.status(403).json({ message: "Accès réservé aux parents" });
    }
    
    const children = await Student.find({ parent: req.user._id })
      .populate("class", "name level")
      .populate("teachers", "name email");
    
    res.json(children);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getChildGrades = async (req, res) => {
  try {
    if (req.user.role !== "parent") {
      return res.status(403).json({ message: "Accès réservé aux parents" });
    }
    
    const student = await Student.findById(req.params.studentId);
    if (!student) return res.status(404).json({ message: "Élève non trouvé" });
    
    if (student.parent.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Accès non autorisé" });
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

module.exports = {
  getDashboard: exports.getDashboard,
  getChildren: exports.getChildren,
  getChildGrades: exports.getChildGrades
};