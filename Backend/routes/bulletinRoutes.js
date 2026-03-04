const express = require("express");
const router = express.Router();
const PDFDocument = require("pdfkit");

const Student = require("../models/Student");
const Grade = require("../models/Grade");
const auth = require("../middleware/authMiddleware");

// ==================================
// 📄 BULLETIN PDF ÉLÈVE
// ==================================
router.get("/:studentId/pdf", auth, async (req, res) => {
  try {
    const student = await Student.findById(req.params.studentId)
      .populate("parent", "name email")
      .populate("class", "name level");

    if (!student) {
      return res.status(404).json({ message: "Élève introuvable" });
    }

    // 🔐 Parent → uniquement ses enfants
    if (
      req.user.role === "parent" &&
      student.parent._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Accès refusé" });
    }

    const grades = await Grade.find({ student: student._id })
      .populate("teacher", "name")
      .sort({ date: 1 });

    // ===============================
    // HEADERS PDF
    // ===============================
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=Bulletin_${student.fullName}.pdf`
    );

    const doc = new PDFDocument({ margin: 50 });
    doc.pipe(res);

    // ===============================
    // HEADER
    // ===============================
    doc
      .fontSize(20)
      .text("ÉCOLE CHARLES BAUDELAIRE", { align: "center" })
      .moveDown(0.5);

    doc
      .fontSize(16)
      .text("Bulletin Scolaire", { align: "center" })
      .moveDown(1);

    doc.fontSize(11);
    doc.text(`Élève : ${student.fullName}`);
    doc.text(`Classe : ${student.class?.name} (${student.class?.level})`);
    doc.text(`Parent : ${student.parent.name}`);
    doc.text(`Année scolaire : ${new Date().getFullYear()} / ${new Date().getFullYear() + 1}`);
    doc.moveDown();

    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown();

    // ===============================
    // NOTES
    // ===============================
    if (grades.length === 0) {
      doc.text("Aucune évaluation disponible.");
    }

    grades.forEach((g, index) => {
      doc
        .fontSize(12)
        .text(`${index + 1}. ${g.subject}`, { underline: true });

      doc.fontSize(10);
      doc.text(`Domaine      : ${g.domain || "-"}`);
      doc.text(`Compétence   : ${g.competence || "-"}`);
      doc.text(`Évaluation   : ${g.evaluation || "-"}`);
      doc.text(`Niveau       : ${g.level}`);
      doc.text(`Note         : ${g.note}/20`);
      doc.text(`Enseignant   : ${g.teacher.name}`);
      if (g.comment) doc.text(`Commentaire  : ${g.comment}`);

      doc.moveDown();
    });

    // ===============================
    // FOOTER
    // ===============================
    doc.moveDown(2);
    doc.text("Signature de l’enseignant :", { align: "left" });
    doc.moveDown(1);
    doc.text("__________________________", { align: "left" });

    doc.moveDown(1);
    doc
      .fontSize(9)
      .fillColor("gray")
      .text(
        "Document généré automatiquement — École Charles Baudelaire",
        { align: "center" }
      );

    doc.end();
  } catch (err) {
    console.error("Erreur PDF bulletin:", err);
    res.status(500).json({ message: "Erreur serveur" });
  }
});

module.exports = router;
