// models/teacher.js - VERSION SANS MIDDLEWARE
const mongoose = require("mongoose");
console.log("🔥 teacher.js chargé (version simple)");

const teacherSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
    unique: true
  },
  specialite: {
    type: String,
    default: "Français"
  },
  classes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Class"
  }],
  students: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student"
  }],
  subjects: [{
    type: String
  }],
  phone: {
    type: String,
    default: ""
  }
}, { 
  timestamps: true 
});

// ✅ PAS DE MIDDLEWARE POUR TESTER

module.exports = mongoose.model("Teacher", teacherSchema);