// scripts/createAdmin.js
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

// Connexion à MongoDB
mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/charles_baudelaire");

(async () => {
  try {
    console.log("🔍 Vérification de l'existence de l'admin...");
    
    const existingAdmin = await User.findOne({ role: "admin" });

    if (existingAdmin) {
      console.log("✅ Admin existe déjà:");
      console.log(`   👤 Nom: ${existingAdmin.name}`);
      console.log(`   📧 Email: ${existingAdmin.email}`);
      console.log(`   🏷️ Role: ${existingAdmin.role}`);
      process.exit(0);
    }

    console.log("⚙️ Création de l'admin...");
    
    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash("admin123", 10);

    // Créer l'admin
    const admin = await User.create({
      name: "Mohssen Bechetnia",
      email: "admin@charlesbaudelaire.tn",
      password: hashedPassword,
      role: "admin"
    });

    console.log("✅ Admin créé avec succès !");
    console.log("📋 Informations de connexion :");
    console.log("   👤 Nom: Administrateur");
    console.log("   📧 Email: admin@charlesbaudelaire.tn");
    console.log("   🔑 Mot de passe: admin123");
    console.log("   🏷️ Role: admin");
    console.log("\n⚠️ IMPORTANT : Changez le mot de passe après la première connexion !");
    
    process.exit(0);
    
  } catch (error) {
    console.error("❌ Erreur lors de la création de l'admin:", error.message);
    process.exit(1);
  }
})();