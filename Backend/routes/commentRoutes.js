// routes/commentRoutes.js
const express = require("express");
const router = express.Router();
const Comment = require("../models/Comment");
const auth = require("../middleware/authMiddleware"); // <-- AJOUTEZ CETTE LIGNE

// 📄 Tous les commentaires/actualités (PUBLIC - pas besoin d'authentification)
router.get("/", async (req, res) => {
  try {
    const comments = await Comment.find().sort({ createdAt: -1 });
    res.json(comments);
  } catch (error) {
    console.error("Erreur GET /comments:", error);
    res.status(500).json({ message: error.message });
  }
});

// ➕ Créer un commentaire (PUBLIC)
router.post("/", async (req, res) => {
  try {
    const comment = await Comment.create(req.body);
    res.status(201).json(comment);
  } catch (error) {
    console.error("Erreur POST /comments:", error);
    res.status(400).json({ message: error.message });
  }
});

// ❌ Supprimer un commentaire/actualité (ADMIN ONLY)
router.delete("/:id", auth, async (req, res) => { // <-- auth est maintenant défini
  try {
    // Vérifier les droits (admin uniquement)
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Admin uniquement" });
    }
    
    const comment = await Comment.findByIdAndDelete(req.params.id);
    
    if (!comment) {
      return res.status(404).json({ message: "Actualité non trouvée" });
    }
    
    res.json({ message: "Actualité supprimée avec succès" });
  } catch (error) {
    console.error("Erreur DELETE /comments/:id:", error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;