const mongoose = require("mongoose");

const gradeSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  type: {
    type: String,
    enum: ["Contrôle", "Devoir", "Oral", "Projet", "Examen", "Quiz", "Composition"],
    required: true
  },
  note: {
    type: Number,
    min: 0,
    max: 20,
    required: true
  },
  // ✅ Relation avec l'élève
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student",
    required: true
  },
  // ✅ Relation avec l'enseignant
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  // ✅ Relation avec la classe
  class: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Class"
  },
  subject: {
    type: String,
    required: true
  },
  competence: {
    type: String,
    trim: true
  },
  level: {
    type: String,
    enum: ["Non acquis", "En cours d'acquisition", "Acquis", "Très bien acquis"],
    default: "En cours d'acquisition"
  },
  comment: {
    type: String,
    trim: true
  },
  isVisible: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model("Grade", gradeSchema);