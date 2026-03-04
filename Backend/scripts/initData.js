require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Class = require("../models/Class");
const Student = require("../models/Student");
const Teacher = require("../models/teacher");

mongoose.connect(process.env.MONGO_URI);

(async () => {
  try {
    console.log("🔧 Initialisation des données...\n");
    
    // 1. ADMIN
    if (!await User.findOne({ role: "admin" })) {
      await User.create({
        name: "Administrateur",
        email: "admin@charlesbaudelaire.tn",
        password: await bcrypt.hash("admin123", 10),
        role: "admin"
      });
      console.log("✅ Admin créé");
    }
    
    // 2. CLASSES
    const classNames = ["PS", "MS", "GS", "CP", "CE1", "CE2", "CM1", "CM2"];
    const createdClasses = [];
    
    for (const name of classNames) {
      let classDoc = await Class.findOne({ name });
      if (!classDoc) {
        classDoc = await Class.create({
          name,
          level: ["PS", "MS", "GS"].includes(name) ? "Maternelle" : "Élémentaire"
        });
        console.log(`✅ Classe créée: ${name}`);
      }
      createdClasses.push(classDoc);
    }
    
    // 3. ENSEIGNANT
    let teacherUser = await User.findOne({ email: "prof@charlesbaudelaire.tn" });
    if (!teacherUser) {
      teacherUser = await User.create({
        name: "Professeur Principal",
        email: "prof@charlesbaudelaire.tn",
        password: await bcrypt.hash("prof123", 10),
        role: "teacher"
      });
      
      await Teacher.create({
        user: teacherUser._id,
        name: "Professeur Principal",
        email: "prof@charlesbaudelaire.tn",
        specialite: "Mathématiques",
        classes: [],
        students: []
      });
      console.log("✅ Enseignant créé");
    }
    
    // 4. PARENTS
    const parentEmails = ["jean.dupont@email.com", "sophie.martin@email.com"];
    const createdParents = [];
    
    for (const email of parentEmails) {
      let parent = await User.findOne({ email });
      if (!parent) {
        parent = await User.create({
          name: email.split('@')[0].split('.').join(' '),
          email,
          password: await bcrypt.hash("parent123", 10),
          role: "parent"
        });
        console.log(`✅ Parent créé: ${parent.name}`);
      }
      createdParents.push(parent);
    }
    
    // 5. ÉLÈVES
    const students = [
      { fullName: "Marie Dupont", parent: createdParents[0], className: "CP", age: 6 },
      { fullName: "Lucas Martin", parent: createdParents[1], className: "CE1", age: 7 }
    ];
    
    for (const s of students) {
      let student = await Student.findOne({ fullName: s.fullName });
      if (!student) {
        const classDoc = await Class.findOne({ name: s.className });
        student = await Student.create({
          fullName: s.fullName,
          parent: s.parent._id,
          class: classDoc._id,
          age: s.age,
          teachers: []
        });
        console.log(`✅ Élève créé: ${s.fullName}`);
      }
    }
    
    console.log("\n🎉 Initialisation terminée !");
    console.log("\n📋 Identifiants:");
    console.log("   Admin: admin@charlesbaudelaire.tn / admin123");
    console.log("   Enseignant: prof@charlesbaudelaire.tn / prof123");
    console.log("   Parents: jean.dupont@email.com / parent123");
    console.log("            sophie.martin@email.com / parent123");
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Erreur:", error);
    process.exit(1);
  }
})();