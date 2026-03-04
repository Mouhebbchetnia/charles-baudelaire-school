const Comment = require("../models/Comment");

/* PUBLIC */
// ➕ Ajouter un commentaire
exports.createComment = async (req, res) => {
  try {
    const comment = await Comment.create(req.body);
    res.status(201).json(comment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

/* ADMIN */
// 📄 Tous les commentaires
exports.getAllComments = async (req, res) => {
  const comments = await Comment.find().sort({ createdAt: -1 });
  res.json(comments);
};

// 👁️‍🗨️ Valider / masquer
exports.toggleVisibility = async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment)
    return res.status(404).json({ message: "Commentaire introuvable" });

  comment.isVisible = !comment.isVisible;
  await comment.save();

  res.json(comment);
};

// ❌ Supprimer
exports.deleteComment = async (req, res) => {
  await Comment.findByIdAndDelete(req.params.id);
  res.json({ message: "Commentaire supprimé" });
};
