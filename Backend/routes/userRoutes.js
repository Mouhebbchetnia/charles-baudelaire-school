// routes/userRoutes.js
const express = require("express");
const router = express.Router();
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const auth = require("../middleware/authMiddleware");

// 📄 Tous les utilisateurs (ADMIN ONLY)
router.get("/", auth, async (req, res) => {
  try {
    console.log("User making request:", req.user);
    
    // Vérifier si l'utilisateur est admin
    if (req.user.role !== "admin") {
      return res.status(403).json({ 
        message: "Accès refusé. Admin uniquement.",
        userRole: req.user.role 
      });
    }
    
    const users = await User.find().select("-password");
    res.json(users);
  } catch (error) {
    console.error("Erreur GET /users:", error);
    res.status(500).json({ message: error.message });
  }
});

// ➕ Créer un utilisateur (ADMIN ONLY)
router.post("/", auth, async (req, res) => {
  try {
    // Vérifier si l'utilisateur est admin
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Accès refusé. Admin uniquement." });
    }
    
    const { name, email, password, role = "parent" } = req.body;
    
    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Tous les champs sont requis" });
    }
    
    // Vérifier si l'email existe déjà
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Cet email est déjà utilisé" });
    }
    
    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Créer l'utilisateur
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role
    });
    
    // Retourner sans le mot de passe
    const userResponse = user.toObject();
    delete userResponse.password;
    
    res.status(201).json({
      message: "Utilisateur créé avec succès",
      user: userResponse
    });
  } catch (error) {
    console.error("Erreur POST /users:", error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;