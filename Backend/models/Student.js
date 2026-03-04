const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true
    },
    age: {
      type: Number,
      required: true,
      min: 3,
      max: 18
    },
    // ✅ Un parent a UN OU PLUSIEURS enfants (relation parent)
    parent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    // ✅ Un élève a UNE classe
    class: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Class",
      required: true
    },
    // ✅ Un élève a UN OU PLUSIEURS enseignants
    teachers: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Teacher"
    }],
    globalLevel: {
      type: String,
      enum: [
        "Non acquis",
        "En cours d'acquisition",
        "Acquis",
        "Très bien acquis"
      ],
      default: "En cours d'acquisition"
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Student", studentSchema);