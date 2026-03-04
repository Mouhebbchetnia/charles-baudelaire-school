const mongoose = require("mongoose");

const classSchema = new mongoose.Schema({
  name: {
    type: String,
    enum: ["PS", "MS", "GS", "CP", "CE1", "CE2", "CM1", "CM2"],
    required: true,
    unique: true
  },

  level: {
    type: String,
    enum: ["Maternelle", "Élémentaire"],
    required: true
  },

  anneeScolaire: {
    type: String,
    default: () => {
      const year = new Date().getFullYear();
      return `${year}-${year + 1}`;
    }
  },

  // ✅ AJOUT IMPORTANT
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Teacher",
    default: null
  },

  // ✅ AJOUT IMPORTANT
  students: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student"
  }]

}, {
  timestamps: true
});

module.exports = mongoose.model("Class", classSchema);
