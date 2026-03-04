const express = require("express");
const router = express.Router();
const news = require("../models/News");
const auth = require("../middleware/authMiddleware");

// 🔓 PUBLIC – affichage Home.jsx
router.get("/", async (req, res) => {
  try {
    const data = await news.find().sort({ createdAt: -1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Erreur chargement actualités" });
  }
});

// 🔐 ADMIN – ajouter actualité
router.post("/", auth, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Accès refusé" });
  }

  try {
    const created = await news.create({
      title: req.body.title,
      content: req.body.content,
      author: req.user._id
    });

    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ message: "Erreur création actualité" });
  }
});

// 🔐 ADMIN – supprimer actualité
router.delete("/:id", auth, async (req, res) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Accès refusé" });
  }

  try {
    await news.findByIdAndDelete(req.params.id);
    res.json({ message: "Actualité supprimée" });
  } catch (err) {
    res.status(500).json({ message: "Erreur suppression actualité" });
  }
});

module.exports = router;
