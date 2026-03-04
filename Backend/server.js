// server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

// CORS
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

app.use(express.json());

connectDB();

// Logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
  next();
});

// Dans server.js, après les autres routes, ajoutez :
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/classes", require("./routes/classRoutes"));
app.use("/api/students", require("./routes/studentRoutes"));
app.use("/api/grades", require("./routes/gradeRoutes"));
app.use("/api/comments", require("./routes/commentRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/parent", require("./routes/parentRoutes"));
app.use("/api/teachers", require("./routes/teacherRoutes"));
app.use("/api/news", require("./routes/newsRoutes"));
app.use("/api/bulletins", require("./routes/bulletinRoutes"));



// Route pour lister toutes les routes disponibles
app.get("/api/routes", (req, res) => {
  const routes = [
    { method: "GET", path: "/api/test" },
    { method: "POST", path: "/api/auth/register" },
    { method: "POST", path: "/api/auth/login" },
    { method: "GET", path: "/api/students" },
    { method: "POST", path: "/api/students" },
    { method: "GET", path: "/api/grades" },
    { method: "POST", path: "/api/grades" },
    { method: "GET", path: "/api/comments" },
    { method: "POST", path: "/api/comments" },
    { method: "GET", path: "/api/users" },
    { method: "POST", path: "/api/users" },
    { method: "GET", path: "/api/parent/dashboard" },
    { method: "GET", path: "/api/parent/children" },
    { method: "GET", path: "/api/parent/grades" }
  ];
  res.json(routes);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Backend prêt sur http://localhost:${PORT}`);
  console.log(`📡 Routes disponibles:`);
  console.log(`   POST http://localhost:${PORT}/api/auth/login`);
  console.log(`   GET  http://localhost:${PORT}/api/students`);
  console.log(`   GET  http://localhost:${PORT}/api/parent/dashboard`);
});