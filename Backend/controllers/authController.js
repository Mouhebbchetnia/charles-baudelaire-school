const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Teacher = require("../models/teacher");
const Class = require("../models/Class");

exports.register = async (req, res) => {
  try {
    const { name, email, password, role, classId } = req.body;
    
    console.log("📦 Données reçues:", { name, email, role, classId });

    // Vérifier email existant
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email déjà utilisé" });
    }

    // Hasher mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);

    // Créer user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role
    });

    // SI ROLE = TEACHER
    if (role === "teacher") {
      // ✅ ÉTAPE IMPORTANTE: Convertir le nom de classe en ID
      let finalClassId = null;
      
      if (classId) {
        // Chercher la classe par son NOM (ex: "CM1", "CP")
        const classDoc = await Class.findOne({ name: classId });
        
        if (classDoc) {
          finalClassId = classDoc._id;
          console.log(`✅ Classe "${classId}" trouvée avec ID: ${finalClassId}`);
        } else {
          return res.status(400).json({ 
            message: `La classe "${classId}" n'existe pas dans la base de données` 
          });
        }
      }

      // Créer l'enseignant avec l'ID réel
      const teacherData = {
        name,
        email,
        user: user._id,
        classes: finalClassId ? [finalClassId] : [],
        students: []
      };
      
      console.log("📝 Création enseignant avec classes:", teacherData.classes);
      
      const teacher = await Teacher.create(teacherData);

      // Mettre à jour la classe
      if (finalClassId) {
        await Class.findByIdAndUpdate(
          finalClassId,
          { teacher: teacher._id }
        );
        console.log(`✅ Classe ${finalClassId} liée à l'enseignant`);
      }
    }

    res.status(201).json({
      message: "Utilisateur créé avec succès",
      user: { _id: user._id, name, email, role }
    });

  } catch (err) {
    console.error("❌ Erreur register:", err);
    res.status(500).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Email invalide" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Mot de passe invalide" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      user
    });

  } catch (err) {
    console.error("❌ Erreur login:", err);
    res.status(500).json({ message: err.message });
  }
};