// src/pages/AdminDashboard.jsx
import React, { useEffect, useState, useCallback } from "react";
import api from "../services/api";
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
  Chip,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  LinearProgress,
  Badge,
  Drawer,
  ListItemIcon,
  useTheme,
  useMediaQuery,
  CircularProgress,
  FormHelperText // AJOUT IMPORTANT
} from "@mui/material";

// Icônes
import {
  Person as PersonIcon,
  People as PeopleIcon,
  School as SchoolIcon,
  Article as ArticleIcon,
  Dashboard as DashboardIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  ContentCopy as CopyIcon,
  Check as CheckIcon,
  Warning as WarningIcon,
  Notifications as NotificationsIcon,
  Search as SearchIcon,
  Home as HomeIcon,
  ChevronRight as ChevronRightIcon,
  CalendarToday as CalendarIcon,
  EmojiEvents as AwardIcon,
  TrendingUp as TrendingUpIcon,
  Download as DownloadIcon,
  Settings as SettingsIcon,
  Menu as MenuIcon,
  Assessment as AssessmentIcon,
  TableChart as TableChartIcon,
  BarChart as BarChartIcon,
  Email as EmailIcon,
  Group as GroupIcon,
  Class as ClassIcon,
  NoteAdd as NoteAddIcon,
  Print as PrintIcon,
  CloudDownload as CloudDownloadIcon,
  Star as StarIcon,
  Error as ErrorIcon,
  CheckCircle as CheckCircleIcon,
  Info as InfoIcon
} from "@mui/icons-material";

const FRENCH_CLASSES = [
  { id: "PS", name: "Petite Section (PS)", age: "3-4 ans", level: "Maternelle", color: "#FFB6C1" },
  { id: "MS", name: "Moyenne Section (MS)", age: "4-5 ans", level: "Maternelle", color: "#FFD700" },
  { id: "GS", name: "Grande Section (GS)", age: "5-6 ans", level: "Maternelle", color: "#98FB98" },
  { id: "CP", name: "Cours Préparatoire (CP)", age: "6-7 ans", level: "Élémentaire", color: "#87CEEB" },
  { id: "CE1", name: "Cours Élémentaire 1 (CE1)", age: "7-8 ans", level: "Élémentaire", color: "#9370DB" },
  { id: "CE2", name: "Cours Élémentaire 2 (CE2)", age: "8-9 ans", level: "Élémentaire", color: "#FFA07A" },
  { id: "CM1", name: "Cours Moyen 1 (CM1)", age: "9-10 ans", level: "Élémentaire", color: "#20B2AA" },
  { id: "CM2", name: "Cours Moyen 2 (CM2)", age: "10-11 ans", level: "Élémentaire", color: "#778899" }
];

const EVALUATIONS = {
  "CP": {
    "Français": {
      "Lecture": ["Lire des syllabes simples", "Lire des mots réguliers", "Lire une phrase simple"],
      "Écriture": ["Copier des syllabes", "Écrire sous la dictée", "Écrire une phrase simple"],
      "Compréhension": ["Comprendre une consigne", "Répondre à une question simple"],
      "Étude de la langue": ["Identifier une phrase"]
    },
    "Mathématiques": {
      "Numération": ["Lire les nombres jusqu'à 20", "Écrire les nombres", "Comparer des nombres"],
      "Calcul": ["Ajouter des nombres", "Soustraire des nombres"],
      "Résolution de problèmes": ["Résoudre un problème simple"],
      "Géométrie": ["Se repérer dans l'espace"]
    }
  }
};

const generateSecurePassword = () => {
  const length = 12;
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const specialChars = '!@#$%^&*';
  const allChars = uppercase + lowercase + numbers + specialChars;
  
  let password = '';
  password += uppercase[Math.floor(Math.random() * uppercase.length)];
  password += lowercase[Math.floor(Math.random() * lowercase.length)];
  password += numbers[Math.floor(Math.random() * numbers.length)];
  password += specialChars[Math.floor(Math.random() * specialChars.length)];
  
  for (let i = 4; i < length; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)];
  }
  
  return password.split('').sort(() => Math.random() - 0.5).join('');
};

const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export default function AdminDashboard() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);
  
  const [students, setStudents] = useState([]);
  const [grades, setGrades] = useState([]);
  const [news, setNews] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  const [activeTab, setActiveTab] = useState("dashboard");
  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [selectedEvaluation, setSelectedEvaluation] = useState(null);
  
  const [teacherForm, setTeacherForm] = useState({
    name: "",
    email: "",
    classId: "CP",
    subjects: []
  });
  
  const [studentForm, setStudentForm] = useState({
    parentName: "",
    parentEmail: "",
    studentName: "",
    classId: "CP",
    age: "6"
  });
  
  const [gradeForm, setGradeForm] = useState({
    studentId: "",
    domain: "Français",
    competence: "",
    evaluation: "",
    level: "Acquis",
    comment: "",
    date: new Date().toISOString().split('T')[0]
  });

  const [showNewsForm, setShowNewsForm] = useState(false);
  const [newsForm, setNewsForm] = useState({
    title: "",
    content: "",
    category: "Général",
    visible: true,
    priority: "normal"
  });
  const [editingNews, setEditingNews] = useState(null);
  const [newsCategories] = useState([
    "Général", "Administratif", "Pédagogique", "Événement", "Urgent"
  ]);
  const [newsPriority] = useState([
    { value: "low", label: "Basse", color: "default" },
    { value: "normal", label: "Normale", color: "info" },
    { value: "high", label: "Haute", color: "warning" },
    { value: "urgent", label: "Urgent", color: "error" }
  ]);
  
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [generatedCredentials, setGeneratedCredentials] = useState(null);
  const [copiedField, setCopiedField] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Non authentifié");
      
      const [studentsRes, gradesRes, teachersRes, newsRes] = await Promise.allSettled([
        api.get("/students"),
        api.get("/grades"),
        api.get("/teachers"),
        api.get("/news")
      ]);
      
      if (studentsRes.status === "fulfilled") {
        setStudents(studentsRes.value.data || []);
      }
      
      if (gradesRes.status === "fulfilled") {
        setGrades(gradesRes.value.data || []);
      }
      
      if (teachersRes.status === "fulfilled") {
        setTeachers(teachersRes.value.data || []);
      }
      
      if (newsRes.status === "fulfilled") {
        setNews(newsRes.value.data || []);
      }
      
    } catch (error) {
      console.error("Erreur chargement:", error);
      
      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/login";
      } else {
        setError(error.response?.data?.message || "Erreur de chargement des données");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const createTeacher = async () => {
    const { name, email, classId } = teacherForm;
    
    if (!name.trim() || !email.trim()) {
      setError("Tous les champs obligatoires doivent être remplis");
      return;
    }
    
    if (!validateEmail(email.trim())) {
      setError("Format d'email invalide");
      return;
    }

    try {
      setLoading(true);
      setError("");
      
      const password = generateSecurePassword();
      const emailClean = email.trim().toLowerCase();
      
      await api.post("/auth/register", {
        name: name.trim(),
        email: emailClean,
        password: password,
        role: "teacher",
        classId: classId 
      });
      
      setGeneratedCredentials({
        email: emailClean,
        password: password,
        name: name.trim(),
        className: FRENCH_CLASSES.find(c => c.id === classId)?.name || classId
      });
      setShowPasswordModal(true);

      setTeacherForm({
        name: "",
        email: "",
        classId: "CP",
        subjects: []
      });

      await fetchData();
      
    } catch (error) {
      console.error("Erreur création enseignant:", error);
      
      if (error.response?.status === 400 && error.response?.data?.message?.includes("existe déjà")) {
        setError("Un compte existe déjà avec cet email");
        return;
      }
      
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
        setError("❌ Erreur de connexion au serveur");
        return;
      }
      
      setError("Erreur lors de la création: " + (error.message || "Erreur inconnue"));
      
    } finally {
      setLoading(false);
    }
  };

  // FONCTION CORRIGÉE POUR CRÉER UN ÉLÈVE
const createStudent = async () => {
  try {
    console.log("🚀 DÉBUT CRÉATION ÉLÈVE - VERSION SIMPLIFIÉE");
    
    const { parentName, parentEmail, studentName, classId, age } = studentForm;
    
    // Validation basique
    if (!parentName || !parentEmail || !studentName || !classId || !age) {
      setError("Tous les champs sont requis");
      return;
    }
    
    setLoading(true);
    setError("");
    
    // ÉTAPE 1 : CRÉER LE PARENT - VERSION MINIMALE
    console.log("📝 ÉTAPE 1 : Création parent");
    const password = generateSecurePassword();
    const cleanEmail = parentEmail.trim().toLowerCase();
    
    // ESSAYER PLUSIEURS FORMATS - L'un d'eux devrait fonctionner
    const parentAttempts = [
      // Essai 1 : Format minimal
      {
        name: parentName.trim(),
        email: cleanEmail,
        password: password,
        role: "parent"
      },
      // Essai 2 : Avec first/last name
      {
        name: parentName.trim(),
        email: cleanEmail,
        password: password,
        role: "parent",
        firstName: parentName.trim().split(' ')[0],
        lastName: parentName.trim().split(' ').slice(1).join(' ') || parentName.trim().split(' ')[0]
      },
      // Essai 3 : Tous les champs possibles
      {
        name: parentName.trim(),
        email: cleanEmail,
        password: password,
        role: "parent",
        firstName: parentName.trim().split(' ')[0],
        lastName: parentName.trim().split(' ').slice(1).join(' ') || parentName.trim().split(' ')[0],
        phone: "0000000000",
        address: "Non spécifié",
        isActive: true,
        classroom: null
      }
    ];
    
    let parentId = null;
    let parentError = null;
    
    // Essayer chaque format jusqu'à ce que l'un fonctionne
    for (let i = 0; i < parentAttempts.length; i++) {
      console.log(`🔄 Essai parent ${i + 1}:`, parentAttempts[i]);
      
      try {
        const parentRes = await api.post("/users", parentAttempts[i]);
        console.log(`✅ Essai ${i + 1} réussi:`, parentRes.data);
        
        // Extraire l'ID de différentes manières
        parentId = parentRes.data._id || 
                  parentRes.data.id || 
                  parentRes.data.user?._id || 
                  parentRes.data.user?.id;
        
        if (parentId) {
          console.log(`🎯 Parent ID obtenu: ${parentId}`);
          break; // Sortir de la boucle si réussi
        }
      } catch (attemptError) {
        console.log(`❌ Essai ${i + 1} échoué:`, attemptError.response?.data?.message || attemptError.message);
        parentError = attemptError;
        
        // Si l'erreur est "existe déjà", essayer de récupérer
        if (attemptError.response?.status === 400 && 
            attemptError.response?.data?.message?.includes("existe")) {
          console.log("👤 Parent existe déjà, tentative de récupération...");
          try {
            const findRes = await api.get(`/users/email/${cleanEmail}`);
            parentId = findRes.data._id || findRes.data.id;
            console.log(`✅ Parent existant trouvé: ${parentId}`);
            break;
          } catch (findError) {
            console.log("❌ Impossible de trouver le parent:", findError.message);
          }
        }
      }
    }
    
    if (!parentId) {
      throw new Error(`Impossible de créer ou trouver le parent: ${parentError?.response?.data?.message || parentError?.message}`);
    }
    
    // ÉTAPE 2 : CRÉER L'ÉLÈVE - VERSION MINIMALE
    console.log("👨‍🎓 ÉTAPE 2 : Création élève");
    
    // ESSAYER PLUSIEURS FORMATS POUR L'ÉLÈVE
    const studentAttempts = [
      // Essai 1 : Format minimal absolu
      {
        name: studentName.trim(),
        parent: parentId,
        classroom: classId,
        age: parseInt(age)
      },
      // Essai 2 : Avec fullName
      {
        fullName: studentName.trim(),
        parent: parentId,
        classroom: classId,
        age: parseInt(age)
      },
      // Essai 3 : Avec first/last name
      {
        firstName: studentName.trim().split(' ')[0],
        lastName: studentName.trim().split(' ').slice(1).join(' ') || studentName.trim().split(' ')[0],
        parent: parentId,
        class: classId,
        age: parseInt(age)
      },
      // Essai 4 : Format complet
      {
        fullName: studentName.trim(),
        firstName: studentName.trim().split(' ')[0],
        lastName: studentName.trim().split(' ').slice(1).join(' ') || studentName.trim().split(' ')[0],
        parent: parentId,
        classroom: classId,
        class: classId, // Les deux au cas où
        age: parseInt(age),
        dateOfBirth: new Date(new Date().getFullYear() - parseInt(age), 0, 1).toISOString().split('T')[0],
        gender: "Non spécifié",
        admissionDate: new Date().toISOString().split('T')[0],
        status: "active"
      }
    ];
    
    let studentCreated = false;
    let studentError = null;
    
    for (let i = 0; i < studentAttempts.length; i++) {
      console.log(`🔄 Essai élève ${i + 1}:`, studentAttempts[i]);
      
      try {
        const studentRes = await api.post("/students", studentAttempts[i]);
        console.log(`✅ Essai ${i + 1} réussi:`, studentRes.data);
        studentCreated = true;
        
        // AFFICHER LES IDENTIFIANTS
        setGeneratedCredentials({
          email: cleanEmail,
          password: password,
          studentName: studentName.trim(),
          parentName: parentName.trim(),
          className: FRENCH_CLASSES.find(c => c.id === classId)?.name || classId,
          age: age
        });
        setShowPasswordModal(true);
        
        break; // Sortir de la boucle si réussi
      } catch (attemptError) {
        console.log(`❌ Essai élève ${i + 1} échoué:`, attemptError.response?.data || attemptError.message);
        studentError = attemptError;
        
        // Si on a les détails de l'erreur, les afficher
        if (attemptError.response?.data) {
          console.log("📋 Détails erreur:", JSON.stringify(attemptError.response.data, null, 2));
          
          if (attemptError.response.data.required) {
            console.log("❗ CHAMPS REQUIS MANQUANTS:", attemptError.response.data.required);
            console.log("📭 DONNÉES ENVOYÉES:", attemptError.response.data.received);
            
            // Si c'est le dernier essai, afficher l'erreur
            if (i === studentAttempts.length - 1) {
              const missing = attemptError.response.data.required.filter(field => 
                !attemptError.response.data.received || 
                attemptError.response.data.received[field] === undefined
              );
              throw new Error(`Champs requis manquants: ${missing.join(", ")}`);
            }
          }
        }
      }
    }
    
    if (!studentCreated) {
      throw new Error(`Impossible de créer l'élève: ${studentError?.response?.data?.message || studentError?.message}`);
    }
    
    // SUCCÈS
    console.log("🎉 CRÉATION RÉUSSIE!");
    
    // Réinitialiser le formulaire
    setStudentForm({
      parentName: "",
      parentEmail: "",
      studentName: "",
      classId: "CP",
      age: "6"
    });
    
    // Recharger les données
    await fetchData();
    
    setSuccess(`✅ Élève "${studentName.trim()}" créé avec succès !`);
    setTimeout(() => setSuccess(""), 5000);
    
  } catch (error) {
    console.error("💥 ERREUR FINALE:", error);
    
    // Message utilisateur clair
    let errorMessage = error.message;
    
    if (error.response?.data?.message) {
      errorMessage = error.response.data.message;
    }
    
    if (error.response?.data?.required) {
      const missing = error.response.data.required.filter(field => 
        !error.response.data.received || error.response.data.received[field] === undefined
      );
      errorMessage = `Champs requis manquants: ${missing.join(", ")}`;
    }
    
    setError(`❌ ${errorMessage}`);
    
    // Logs détaillés pour debug
    if (error.response) {
      console.error("📊 Détails réponse erreur:", {
        status: error.response.status,
        data: error.response.data,
        headers: error.response.headers
      });
    }
  } finally {
    setLoading(false);
  }
};

  const saveGrade = async () => {
    if (!gradeForm.studentId || !gradeForm.evaluation || !gradeForm.level) {
      setError("Remplissez tous les champs obligatoires");
      return;
    }

    try {
      setLoading(true);
      
      await api.post("/grades", {
        student: gradeForm.studentId,
        domain: gradeForm.domain,
        competence: gradeForm.competence,
        evaluation: gradeForm.evaluation,
        level: gradeForm.level,
        comment: gradeForm.comment,
        date: gradeForm.date,
        value: gradeForm.level === "Acquis" ? 20 : gradeForm.level === "En cours" ? 10 : 0
      });
      
      setSuccess("✅ Évaluation enregistrée avec succès");
      setGradeForm({
        studentId: "",
        domain: "Français",
        competence: "",
        evaluation: "",
        level: "Acquis",
        comment: "",
        date: new Date().toISOString().split('T')[0]
      });
      
      await fetchData();
      
      setTimeout(() => setSuccess(""), 3000);
      
    } catch (error) {
      console.error("Erreur évaluation:", error);
      setError(error.response?.data?.message || "Erreur lors de l'enregistrement");
    } finally {
      setLoading(false);
    }
  };

  const createNews = async () => {
    const { title, content, category } = newsForm;
    
    if (!title.trim() || !content.trim()) {
      setError("Le titre et le contenu sont obligatoires");
      return;
    }

    try {
      setLoading(true);
      setError("");
      
      await api.post("/news", {
        title: title.trim(),
        content: content.trim(),
        category,
        visible: newsForm.visible,
        priority: newsForm.priority,
        author: "Administration"
      });
      
      setSuccess("✅ Actualité publiée avec succès");
      setShowNewsForm(false);
      resetNewsForm();
      await fetchData();
      
      setTimeout(() => setSuccess(""), 3000);
      
    } catch (error) {
      console.error("Erreur création actualité:", error);
      setError(error.response?.data?.message || "Erreur lors de la publication");
    } finally {
      setLoading(false);
    }
  };

  const updateNews = async () => {
    const { title, content, category } = newsForm;
    
    if (!title.trim() || !content.trim()) {
      setError("Le titre et le contenu sont obligatoires");
      return;
    }

    try {
      setLoading(true);
      setError("");
      
      await api.put(`/news/${editingNews._id}`, {
        title: title.trim(),
        content: content.trim(),
        category,
        visible: newsForm.visible,
        priority: newsForm.priority
      });
      
      setSuccess("✅ Actualité modifiée avec succès");
      setShowNewsForm(false);
      setEditingNews(null);
      resetNewsForm();
      await fetchData();
      
      setTimeout(() => setSuccess(""), 3000);
      
    } catch (error) {
      console.error("Erreur modification actualité:", error);
      setError(error.response?.data?.message || "Erreur lors de la modification");
    } finally {
      setLoading(false);
    }
  };

  const deleteNews = async (id) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cette actualité ?")) {
      return;
    }

    try {
      setLoading(true);
      
      await api.delete(`/news/${id}`);
      
      setSuccess("✅ Actualité supprimée avec succès");
      await fetchData();
      
      setTimeout(() => setSuccess(""), 3000);
      
    } catch (error) {
      console.error("Erreur suppression actualité:", error);
      setError(error.response?.data?.message || "Erreur lors de la suppression");
    } finally {
      setLoading(false);
    }
  };

  const toggleNewsVisibility = async (newsItem) => {
    try {
      setLoading(true);
      
      await api.put(`/news/${newsItem._id}`, {
        visible: !newsItem.visible
      });
      
      setSuccess(`✅ Actualité ${!newsItem.visible ? "publiée" : "masquée"}`);
      await fetchData();
      
      setTimeout(() => setSuccess(""), 3000);
      
    } catch (error) {
      console.error("Erreur modification visibilité:", error);
      setError(error.response?.data?.message || "Erreur lors de la modification");
    } finally {
      setLoading(false);
    }
  };

  const resetNewsForm = () => {
    setNewsForm({
      title: "",
      content: "",
      category: "Général",
      visible: true,
      priority: "normal"
    });
    setEditingNews(null);
  };

  const handleEditNews = (newsItem) => {
    setEditingNews(newsItem);
    setNewsForm({
      title: newsItem.title,
      content: newsItem.content,
      category: newsItem.category || "Général",
      visible: newsItem.visible,
      priority: newsItem.priority || "normal"
    });
    setShowNewsForm(true);
  };

  const handleCreateNews = () => {
    resetNewsForm();
    setShowNewsForm(true);
  };

  const copyToClipboard = async (text, field) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch (err) {
      console.error('Erreur lors de la copie:', err);
    }
  };

  const closePasswordModal = () => {
    setShowPasswordModal(false);
    setGeneratedCredentials(null);
    setCopiedField(null);
  };

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  const handleSelectClass = (classId) => {
    setSelectedClass(classId);
    setActiveTab("classe");
  };

  const handleSelectStudent = (student) => {
    setSelectedStudent(student);
    setActiveTab("eleve");
  };

  const handleBackToClasses = () => {
    setSelectedClass(null);
    setSelectedStudent(null);
    setActiveTab("dashboard");
  };

  const stats = {
    students: students.length,
    teachers: teachers.length,
    news: news.length,
    classes: FRENCH_CLASSES.length,
    avgGrade: grades.length > 0 
      ? (grades.filter(g => g.value).reduce((sum, g) => sum + parseFloat(g.value), 0) / grades.filter(g => g.value).length).toFixed(1)
      : "0.0"
  };

  const filteredStudents = selectedClass ? students.filter(s => s.classroom === selectedClass) : [];
  const filteredGrades = selectedClass 
    ? grades.filter(g => {
        const student = students.find(s => s._id === g.student);
        return student?.classroom === selectedClass;
      })
    : grades;

  const studentGrades = selectedStudent 
    ? grades.filter(g => g.student === selectedStudent._id)
    : [];

  const renderPasswordModal = () => (
    <Dialog open={showPasswordModal} onClose={closePasswordModal} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box display="flex" alignItems="center" gap={1}>
          <CheckIcon color="success" />
          <Typography variant="h6">Compte créé avec succès</Typography>
        </Box>
      </DialogTitle>
      <DialogContent>
        <Box mb={3}>
          <Card variant="outlined" sx={{ bgcolor: 'info.50', mb: 2 }}>
            <CardContent>
              <Typography color="info.main" fontWeight="medium" gutterBottom>
                Informations
              </Typography>
              <Typography variant="body2" color="info.main">
                <strong>Nom:</strong> {generatedCredentials?.name || generatedCredentials?.parentName}
              </Typography>
              {generatedCredentials?.studentName && (
                <Typography variant="body2" color="info.main">
                  <strong>Élève:</strong> {generatedCredentials.studentName}
                </Typography>
              )}
              {generatedCredentials?.className && (
                <Typography variant="body2" color="info.main">
                  <strong>Classe:</strong> {generatedCredentials.className}
                </Typography>
              )}
            </CardContent>
          </Card>

          <Card variant="outlined" sx={{ bgcolor: 'warning.50', mb: 2 }}>
            <CardContent>
              <Typography color="warning.main" fontWeight="medium" gutterBottom>
                Identifiants de connexion
              </Typography>
              
              <Box mb={2}>
                <Typography variant="caption" color="text.secondary">
                  Email
                </Typography>
                <Paper variant="outlined" sx={{ p: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" fontFamily="monospace">
                    {generatedCredentials?.email}
                  </Typography>
                  <IconButton size="small" onClick={() => copyToClipboard(generatedCredentials?.email, 'email')}>
                    {copiedField === 'email' ? <CheckIcon color="success" /> : <CopyIcon />}
                  </IconButton>
                </Paper>
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary">
                  Mot de passe temporaire
                </Typography>
                <Paper variant="outlined" sx={{ p: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="body2" fontFamily="monospace">
                    {generatedCredentials?.password}
                  </Typography>
                  <IconButton size="small" onClick={() => copyToClipboard(generatedCredentials?.password, 'password')}>
                    {copiedField === 'password' ? <CheckIcon color="success" /> : <CopyIcon />}
                  </IconButton>
                </Paper>
              </Box>
            </CardContent>
          </Card>

          <Alert severity="warning" icon={<WarningIcon />}>
            Ces identifiants ne seront plus affichés. Notez-les et transmettez-les.
          </Alert>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={closePasswordModal} variant="contained" color="primary">
          J'ai noté les identifiants
        </Button>
      </DialogActions>
    </Dialog>
  );

  const renderNewsModal = () => (
    <Dialog open={showNewsForm} onClose={() => setShowNewsForm(false)} maxWidth="md" fullWidth>
      <DialogTitle>
        {editingNews ? "Modifier l'actualité" : "Nouvelle actualité"}
      </DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 2 }}>
          <TextField
            fullWidth
            label="Titre *"
            value={newsForm.title}
            onChange={(e) => setNewsForm({...newsForm, title: e.target.value})}
            sx={{ mb: 2 }}
          />
          
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Catégorie</InputLabel>
            <Select
              value={newsForm.category}
              label="Catégorie"
              onChange={(e) => setNewsForm({...newsForm, category: e.target.value})}
            >
              {newsCategories.map(category => (
                <MenuItem key={category} value={category}>{category}</MenuItem>
              ))}
            </Select>
          </FormControl>

          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={6}>
              <FormControl fullWidth>
                <InputLabel>Priorité</InputLabel>
                <Select
                  value={newsForm.priority}
                  label="Priorité"
                  onChange={(e) => setNewsForm({...newsForm, priority: e.target.value})}
                >
                  {newsPriority.map(priority => (
                    <MenuItem key={priority.value} value={priority.value}>
                      {priority.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6}>
              <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                <Button
                  fullWidth
                  variant={newsForm.visible ? "contained" : "outlined"}
                  color={newsForm.visible ? "success" : "inherit"}
                  onClick={() => setNewsForm({...newsForm, visible: true})}
                  startIcon={<VisibilityIcon />}
                >
                  Visible
                </Button>
                <Button
                  fullWidth
                  variant={!newsForm.visible ? "contained" : "outlined"}
                  color={!newsForm.visible ? "error" : "inherit"}
                  onClick={() => setNewsForm({...newsForm, visible: false})}
                  startIcon={<VisibilityOffIcon />}
                >
                  Masquée
                </Button>
              </Box>
            </Grid>
          </Grid>

          <TextField
            fullWidth
            label="Contenu *"
            multiline
            rows={8}
            value={newsForm.content}
            onChange={(e) => setNewsForm({...newsForm, content: e.target.value})}
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => setShowNewsForm(false)}>Annuler</Button>
        <Button
          variant="contained"
          onClick={editingNews ? updateNews : createNews}
          disabled={loading || !newsForm.title.trim() || !newsForm.content.trim()}
        >
          {loading ? "Enregistrement..." : editingNews ? "Modifier" : "Publier"}
        </Button>
      </DialogActions>
    </Dialog>
  );

  const renderNewsSection = () => (
    <Card sx={{ mb: 3 }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box>
            <Typography variant="h6" gutterBottom display="flex" alignItems="center">
              <ArticleIcon sx={{ mr: 1, color: 'warning.main' }} />
              Gestion des actualités
            </Typography>
            <Typography color="text.secondary" variant="body2">
              {news.length} actualité{news.length > 1 ? 's' : ''} publiée{news.length > 1 ? 's' : ''}
            </Typography>
          </Box>
          
          <Button
            variant="contained"
            color="warning"
            startIcon={<AddIcon />}
            onClick={handleCreateNews}
          >
            Nouvelle actualité
          </Button>
        </Box>
        
        {news.length === 0 ? (
          <Box textAlign="center" py={4}>
            <ArticleIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
            <Typography color="text.secondary" gutterBottom>
              Aucune actualité publiée
            </Typography>
            <Button
              variant="outlined"
              onClick={handleCreateNews}
              sx={{ mt: 1 }}
            >
              Publier une actualité
            </Button>
          </Box>
        ) : (
          <List>
            {news.map(item => {
              const priority = newsPriority.find(p => p.value === item.priority) || newsPriority[1];
              
              return (
                <React.Fragment key={item._id}>
                  <ListItem
                    secondaryAction={
                      <Box>
                        <Tooltip title={item.visible ? "Masquer" : "Publier"}>
                          <IconButton onClick={() => toggleNewsVisibility(item)} sx={{ mr: 1 }}>
                            {item.visible ? <VisibilityOffIcon /> : <VisibilityIcon />}
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Modifier">
                          <IconButton onClick={() => handleEditNews(item)} sx={{ mr: 1 }}>
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Supprimer">
                          <IconButton onClick={() => deleteNews(item._id)} color="error">
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    }
                  >
                    <ListItemAvatar>
                      <Avatar sx={{ bgcolor: priority.color === 'error' ? 'error.main' : 
                        priority.color === 'warning' ? 'warning.main' : 
                        priority.color === 'info' ? 'info.main' : 'default' }}>
                        <ArticleIcon />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Box display="flex" alignItems="center" gap={1}>
                          <Typography variant="subtitle1" fontWeight="medium">
                            {item.title}
                          </Typography>
                          <Chip
                            label={priority.label}
                            size="small"
                            color={priority.color}
                          />
                          <Chip
                            label={item.visible ? "Visible" : "Masquée"}
                            size="small"
                            color={item.visible ? "success" : "default"}
                          />
                          {item.category && (
                            <Chip
                              label={item.category}
                              size="small"
                              color="info"
                              variant="outlined"
                            />
                          )}
                        </Box>
                      }
                      secondary={
                        <>
                          <Typography variant="body2" color="text.secondary" paragraph>
                            {item.content.substring(0, 150)}...
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Publié le {new Date(item.createdAt).toLocaleDateString()} par {item.author || 'Administration'}
                          </Typography>
                        </>
                      }
                    />
                  </ListItem>
                  <Divider variant="inset" />
                </React.Fragment>
              );
            })}
          </List>
        )}
      </CardContent>
    </Card>
  );

  const renderSidebar = () => (
    <Drawer
      variant={isMobile ? "temporary" : "permanent"}
      open={isMobile ? drawerOpen : true}
      onClose={() => setDrawerOpen(false)}
      sx={{
        width: 280,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: 280,
          boxSizing: 'border-box',
          bgcolor: 'background.paper',
          borderRight: '1px solid',
          borderColor: 'divider'
        },
      }}
    >
      <Box sx={{ p: 3 }}>
        <Box display="flex" alignItems="center" mb={4}>
          <Avatar sx={{ bgcolor: 'primary.main', mr: 2, width: 40, height: 40 }}>
            <PersonIcon />
          </Avatar>
          <Box>
            <Typography variant="subtitle1" fontWeight="medium">
              Administrateur
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Directeur
            </Typography>
          </Box>
        </Box>

        <List>
          <ListItem 
            button 
            selected={activeTab === "dashboard"}
            onClick={() => {
              setActiveTab("dashboard");
              handleBackToClasses();
              if (isMobile) setDrawerOpen(false);
            }}
          >
            <ListItemIcon>
              <DashboardIcon />
            </ListItemIcon>
            <ListItemText primary="Tableau de bord" />
          </ListItem>
          
          {selectedClass && (
            <ListItem 
              button 
              selected={activeTab === "classe"}
              onClick={() => {
                setActiveTab("classe");
                if (isMobile) setDrawerOpen(false);
              }}
            >
              <ListItemIcon>
                <SchoolIcon />
              </ListItemIcon>
              <ListItemText 
                primary={FRENCH_CLASSES.find(c => c.id === selectedClass)?.name || "Classe"} 
              />
            </ListItem>
          )}
          
          {selectedStudent && (
            <ListItem 
              button 
              selected={activeTab === "eleve"}
              onClick={() => {
                setActiveTab("eleve");
                if (isMobile) setDrawerOpen(false);
              }}
            >
              <ListItemIcon>
                <PersonIcon />
              </ListItemIcon>
              <ListItemText primary={selectedStudent.fullName} />
            </ListItem>
          )}
        </List>
        
        <Divider sx={{ my: 2 }} />
        
        <Typography variant="caption" color="text.secondary" sx={{ px: 2, mb: 1, display: 'block' }}>
          Statistiques
        </Typography>
        
        <List dense>
          <ListItem>
            <ListItemIcon>
              <PeopleIcon />
            </ListItemIcon>
            <ListItemText 
              primary="Élèves" 
              secondary={stats.students}
            />
          </ListItem>
          <ListItem>
            <ListItemIcon>
              <SchoolIcon />
            </ListItemIcon>
            <ListItemText 
              primary="Enseignants" 
              secondary={stats.teachers}
            />
          </ListItem>
          <ListItem>
            <ListItemIcon>
              <ArticleIcon />
            </ListItemIcon>
            <ListItemText 
              primary="Actualités" 
              secondary={stats.news}
            />
          </ListItem>
        </List>
      </Box>
    </Drawer>
  );

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'grey.50' }}>
      {renderSidebar()}
      {renderPasswordModal()}
      {renderNewsModal()}

      <Box component="main" sx={{ flexGrow: 1, p: 3, pt : 10  }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            {isMobile && (
              <IconButton onClick={() => setDrawerOpen(true)} sx={{ mr: 2 }}>
                <MenuIcon />
              </IconButton>
            )}
            <Box>
              <Typography variant="h4" fontWeight="bold" gutterBottom>
                {activeTab === "dashboard" && "Tableau de Bord"}
                {activeTab === "classe" && FRENCH_CLASSES.find(c => c.id === selectedClass)?.name}
                {activeTab === "eleve" && selectedStudent?.fullName}
              </Typography>
              <Typography color="text.secondary">
                {activeTab === "dashboard" && "Gestion complète de l'école"}
                {activeTab === "classe" && `${filteredStudents.length} élève${filteredStudents.length > 1 ? 's' : ''}`}
                {activeTab === "eleve" && "Détails de l'élève"}
              </Typography>
            </Box>
            
            <Box display="flex" alignItems="center" gap={2}>
              <TextField
                size="small"
                placeholder="Rechercher..."
                InputProps={{
                  startAdornment: <SearchIcon sx={{ color: 'text.secondary', mr: 1 }} />
                }}
                sx={{ width: 200 }}
              />
              <IconButton>
                <Badge badgeContent={3} color="error">
                  <NotificationsIcon />
                </Badge>
              </IconButton>
              <Button
                variant="outlined"
                startIcon={<SettingsIcon />}
              >
                Paramètres
              </Button>
            </Box>
          </Box>

          {/* Breadcrumb */}
          <Box sx={{ display: 'flex', alignItems: 'center', color: 'text.secondary' }}>
            <Button 
              startIcon={<HomeIcon />}
              onClick={handleBackToClasses}
              color="inherit"
            >
              Tableau de bord
            </Button>
            
            {selectedClass && (
              <>
                <ChevronRightIcon fontSize="small" />
                <Button 
                  startIcon={<SchoolIcon />}
                  onClick={() => { setSelectedStudent(null); setActiveTab("classe"); }}
                  color="inherit"
                >
                  {FRENCH_CLASSES.find(c => c.id === selectedClass)?.name}
                </Button>
              </>
            )}
            
            {selectedStudent && (
              <>
                <ChevronRightIcon fontSize="small" />
                <Typography color="primary" display="flex" alignItems="center">
                  <PersonIcon sx={{ mr: 0.5, fontSize: 20 }} />
                  {selectedStudent.fullName}
                </Typography>
              </>
            )}
          </Box>
        </Box>

        {/* Messages */}
        {error && (
          <Alert severity="error" onClose={clearMessages} sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        
        {success && (
          <Alert severity="success" onClose={clearMessages} sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}

        {/* DASHBOARD PRINCIPAL */}
        {activeTab === "dashboard" && !selectedClass && (
          <Box>
            {/* Stats Cards */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} sm={6} md={3}>
                <Card>
                  <CardContent>
                    <Box display="flex" alignItems="center" justifyContent="space-between">
                      <Box>
                        <Typography color="text.secondary" variant="body2">
                          Élèves
                        </Typography>
                        <Typography variant="h4" fontWeight="bold">
                          {stats.students}
                        </Typography>
                      </Box>
                      <Avatar sx={{ bgcolor: 'primary.light' }}>
                        <PeopleIcon />
                      </Avatar>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Card>
                  <CardContent>
                    <Box display="flex" alignItems="center" justifyContent="space-between">
                      <Box>
                        <Typography color="text.secondary" variant="body2">
                          Enseignants
                        </Typography>
                        <Typography variant="h4" fontWeight="bold">
                          {stats.teachers}
                        </Typography>
                      </Box>
                      <Avatar sx={{ bgcolor: 'success.light' }}>
                        <SchoolIcon />
                      </Avatar>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Card>
                  <CardContent>
                    <Box display="flex" alignItems="center" justifyContent="space-between">
                      <Box>
                        <Typography color="text.secondary" variant="body2">
                          Classes
                        </Typography>
                        <Typography variant="h4" fontWeight="bold">
                          {stats.classes}
                        </Typography>
                      </Box>
                      <Avatar sx={{ bgcolor: 'warning.light' }}>
                        <ClassIcon />
                      </Avatar>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Card>
                  <CardContent>
                    <Box display="flex" alignItems="center" justifyContent="space-between">
                      <Box>
                        <Typography color="text.secondary" variant="body2">
                          Actualités
                        </Typography>
                        <Typography variant="h4" fontWeight="bold">
                          {stats.news}
                        </Typography>
                      </Box>
                      <Avatar sx={{ bgcolor: 'info.light' }}>
                        <ArticleIcon />
                      </Avatar>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Inscription rapide */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
              {/* Inscription enseignant */}
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom display="flex" alignItems="center">
                      <SchoolIcon sx={{ mr: 1, color: 'primary.main' }} />
                      Inscrire un enseignant
                    </Typography>
                    
                    <Box sx={{ '& .MuiTextField-root': { mb: 2 } }}>
                      <TextField
                        fullWidth
                        label="Nom complet *"
                        value={teacherForm.name}
                        onChange={(e) => setTeacherForm({...teacherForm, name: e.target.value})}
                        error={!teacherForm.name}
                        helperText={!teacherForm.name ? "Champ requis" : ""}
                      />
                      
                      <TextField
                        fullWidth
                        label="Email *"
                        type="email"
                        value={teacherForm.email}
                        onChange={(e) => setTeacherForm({...teacherForm, email: e.target.value})}
                        error={!teacherForm.email}
                        helperText={!teacherForm.email ? "Champ requis" : ""}
                      />
                      
                      <FormControl fullWidth sx={{ mb: 2 }}>
                        <InputLabel>Classe assignée</InputLabel>
                        <Select
                          value={teacherForm.classId}
                          label="Classe assignée"
                          onChange={(e) => setTeacherForm({...teacherForm, classId: e.target.value})}
                        >
                          {FRENCH_CLASSES.map(c => (
                            <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                      
                      <Button
                        fullWidth
                        variant="contained"
                        onClick={createTeacher}
                        disabled={loading || !teacherForm.name || !teacherForm.email}
                      >
                        {loading ? "Création en cours..." : "Inscrire l'enseignant"}
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              {/* Inscription élève */}
              <Grid item xs={12} md={6}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom display="flex" alignItems="center">
                      <PersonIcon sx={{ mr: 1, color: 'success.main' }} />
                      Inscrire un élève
                    </Typography>
                    
                    <Box sx={{ '& .MuiTextField-root': { mb: 2 } }}>
                      <TextField
                        fullWidth
                        label="Nom parent *"
                        value={studentForm.parentName}
                        onChange={(e) => setStudentForm({...studentForm, parentName: e.target.value})}
                        error={!studentForm.parentName}
                        helperText={!studentForm.parentName ? "Champ requis" : ""}
                      />
                      
                      <TextField
                        fullWidth
                        label="Email parent *"
                        type="email"
                        value={studentForm.parentEmail}
                        onChange={(e) => setStudentForm({...studentForm, parentEmail: e.target.value})}
                        error={!studentForm.parentEmail || !validateEmail(studentForm.parentEmail)}
                        helperText={
                          !studentForm.parentEmail ? "Champ requis" :
                          !validateEmail(studentForm.parentEmail) ? "Format email invalide" : ""
                        }
                      />
                      
                      <TextField
                        fullWidth
                        label="Nom élève *"
                        value={studentForm.studentName}
                        onChange={(e) => setStudentForm({...studentForm, studentName: e.target.value})}
                        error={!studentForm.studentName}
                        helperText={!studentForm.studentName ? "Champ requis" : ""}
                      />
                      
                      <TextField
                        fullWidth
                        label="Âge *"
                        type="number"
                        value={studentForm.age}
                        onChange={(e) => setStudentForm({...studentForm, age: e.target.value})}
                        InputProps={{
                          inputProps: { 
                            min: 3, 
                            max: 18 
                          }
                        }}
                        error={!studentForm.age || studentForm.age < 3 || studentForm.age > 18}
                        helperText={
                          !studentForm.age ? "Champ requis" :
                          studentForm.age < 3 || studentForm.age > 18 ? "Âge entre 3 et 18 ans" : ""
                        }
                      />
                      
                      <FormControl fullWidth sx={{ mb: 2 }} error={!studentForm.classId}>
                        <InputLabel>Classe *</InputLabel>
                        <Select
                          value={studentForm.classId}
                          label="Classe *"
                          onChange={(e) => setStudentForm({...studentForm, classId: e.target.value})}
                        >
                          {FRENCH_CLASSES.map(c => (
                            <MenuItem key={c.id} value={c.id}>
                              {c.name} ({c.age})
                            </MenuItem>
                          ))}
                        </Select>
                        {!studentForm.classId && (
                          <FormHelperText>Champ requis</FormHelperText>
                        )}
                      </FormControl>
                      
                      <Button
                        fullWidth
                        variant="contained"
                        color="success"
                        onClick={createStudent}
                        disabled={loading || 
                          !studentForm.parentName || 
                          !studentForm.parentEmail || 
                          !validateEmail(studentForm.parentEmail) ||
                          !studentForm.studentName || 
                          !studentForm.classId || 
                          !studentForm.age ||
                          studentForm.age < 3 ||
                          studentForm.age > 18}
                      >
                        {loading ? "Création en cours..." : "Inscrire l'élève"}
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Section des actualités */}
            {renderNewsSection()}

            {/* Classes */}
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Classes de l'école
                </Typography>
                
                <Grid container spacing={2}>
                  {FRENCH_CLASSES.map(classItem => {
                    const classStudents = students.filter(s => s.classroom === classItem.id);
                    const classTeacher = teachers.find(t => t.classroom === classItem.id);
                    
                    return (
                      <Grid item xs={12} sm={6} md={3} key={classItem.id}>
                        <Card 
                          sx={{ 
                            cursor: 'pointer',
                            '&:hover': { 
                              transform: 'translateY(-4px)',
                              transition: 'transform 0.2s',
                              boxShadow: 3
                            }
                          }}
                          onClick={() => handleSelectClass(classItem.id)}
                        >
                          <CardContent>
                            <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                              <Box>
                                <Typography variant="h6" fontWeight="bold">
                                  {classItem.name}
                                </Typography>
                                <Typography color="text.secondary" variant="body2">
                                  {classItem.age}
                                </Typography>
                              </Box>
                              <Avatar sx={{ bgcolor: classItem.color }}>
                                {classItem.id}
                              </Avatar>
                            </Box>
                            
                            <Divider sx={{ my: 2 }} />
                            
                            <Box>
                              <Box display="flex" justifyContent="space-between" mb={1}>
                                <Typography variant="body2" color="text.secondary">
                                  Élèves:
                                </Typography>
                                <Typography fontWeight="medium">
                                  {classStudents.length}
                                </Typography>
                              </Box>
                              
                              <Box display="flex" justifyContent="space-between">
                                <Typography variant="body2" color="text.secondary">
                                  Enseignant:
                                </Typography>
                                <Typography fontWeight="medium">
                                  {classTeacher?.name || "À assigner"}
                                </Typography>
                              </Box>
                            </Box>
                            
                            <Button
                              fullWidth
                              endIcon={<ChevronRightIcon />}
                              sx={{ mt: 2 }}
                            >
                              Voir la classe
                            </Button>
                          </CardContent>
                        </Card>
                      </Grid>
                    );
                  })}
                </Grid>
              </CardContent>
            </Card>
          </Box>
        )}

        {/* VUE CLASSE */}
        {activeTab === "classe" && selectedClass && (
          <Box>
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={4}>
                  <Box>
                    <Typography variant="h5" fontWeight="bold" gutterBottom>
                      {FRENCH_CLASSES.find(c => c.id === selectedClass)?.name}
                    </Typography>
                    <Typography color="text.secondary">
                      {filteredStudents.length} élève{filteredStudents.length > 1 ? 's' : ''}
                    </Typography>
                  </Box>
                  
                  <Box display="flex" gap={2}>
                    <Button 
                      variant="contained"
                      startIcon={<TableChartIcon />}
                    >
                      Vue classe
                    </Button>
                    <Button 
                      variant="outlined"
                      startIcon={<AssessmentIcon />}
                    >
                      Vue compétence
                    </Button>
                  </Box>
                </Box>

                <Tabs 
                  value={selectedEvaluation || "eleves"}
                  onChange={(e, newValue) => setSelectedEvaluation(newValue)}
                  sx={{ mb: 3 }}
                >
                  <Tab value="eleves" label="Élèves" />
                  <Tab value="evaluations" label="Évaluations" />
                  <Tab value="resultats" label="Résultats" />
                  <Tab value="bilans" label="Bilans" />
                </Tabs>

                {/* Liste élèves */}
                {(!selectedEvaluation || selectedEvaluation === "eleves") && (
                  <Grid container spacing={2}>
                    {filteredStudents.map(student => (
                      <Grid item xs={12} sm={6} md={4} key={student._id}>
                        <Card 
                          sx={{ 
                            cursor: 'pointer',
                            '&:hover': { bgcolor: 'action.hover' }
                          }}
                          onClick={() => handleSelectStudent(student)}
                        >
                          <CardContent>
                            <Box display="flex" alignItems="center" gap={2} mb={2}>
                              <Avatar sx={{ bgcolor: 'primary.main' }}>
                                {student.fullName.charAt(0)}
                              </Avatar>
                              <Box>
                                <Typography fontWeight="medium">
                                  {student.fullName}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  {student.age} ans
                                </Typography>
                              </Box>
                            </Box>
                            
                            <Divider sx={{ my: 2 }} />
                            
                            <Box>
                              <Box display="flex" justifyContent="space-between" mb={1}>
                                <Typography variant="body2" color="text.secondary">
                                  Notes:
                                </Typography>
                                <Typography>
                                  {grades.filter(g => g.student === student._id).length}
                                </Typography>
                              </Box>
                              
                              <Box display="flex" justifyContent="space-between">
                                <Typography variant="body2" color="text.secondary">
                                  Statut:
                                </Typography>
                                <Chip
                                  label={grades.filter(g => g.student === student._id).length > 5 ? 'À jour' : 'En attente'}
                                  size="small"
                                  color={grades.filter(g => g.student === student._id).length > 5 ? 'success' : 'warning'}
                                />
                              </Box>
                            </Box>
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                )}

                {/* Résultats */}
                {selectedEvaluation === "resultats" && (
                  <Box>
                    <Grid container spacing={3} sx={{ mb: 4 }}>
                      <Grid item xs={12} md={4}>
                        <Card>
                          <CardContent>
                            <Box display="flex" alignItems="center" justifyContent="space-between">
                              <Box>
                                <Typography color="success.main" variant="h4" fontWeight="bold">
                                  {filteredGrades.filter(g => g.level === "Acquis").length}
                                </Typography>
                                <Typography color="text.secondary">
                                  Acquis
                                </Typography>
                              </Box>
                              <Avatar sx={{ bgcolor: 'success.light' }}>
                                <CheckIcon color="success" />
                              </Avatar>
                            </Box>
                          </CardContent>
                        </Card>
                      </Grid>
                      
                      <Grid item xs={12} md={4}>
                        <Card>
                          <CardContent>
                            <Box display="flex" alignItems="center" justifyContent="space-between">
                              <Box>
                                <Typography color="warning.main" variant="h4" fontWeight="bold">
                                  {filteredGrades.filter(g => g.level === "En cours").length}
                                </Typography>
                                <Typography color="text.secondary">
                                  En cours
                                </Typography>
                              </Box>
                              <Avatar sx={{ bgcolor: 'warning.light' }}>
                                <CalendarIcon color="warning" />
                              </Avatar>
                            </Box>
                          </CardContent>
                        </Card>
                      </Grid>
                      
                      <Grid item xs={12} md={4}>
                        <Card>
                          <CardContent>
                            <Box display="flex" alignItems="center" justifyContent="space-between">
                              <Box>
                                <Typography color="error.main" variant="h4" fontWeight="bold">
                                  {filteredGrades.filter(g => g.level === "Non acquis").length}
                                </Typography>
                                <Typography color="text.secondary">
                                  Non acquis
                                </Typography>
                              </Box>
                              <Avatar sx={{ bgcolor: 'error.light' }}>
                                <TrendingUpIcon color="error" />
                              </Avatar>
                            </Box>
                          </CardContent>
                        </Card>
                      </Grid>
                    </Grid>

                    <TableContainer component={Paper} variant="outlined">
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell>Élève</TableCell>
                            <TableCell align="center">Acquis</TableCell>
                            <TableCell align="center">En cours</TableCell>
                            <TableCell align="center">Non acquis</TableCell>
                            <TableCell>Progression</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {filteredStudents.map(student => {
                            const studentGrades = grades.filter(g => g.student === student._id);
                            const stats = {
                              acquis: studentGrades.filter(g => g.level === "Acquis").length,
                              enCours: studentGrades.filter(g => g.level === "En cours").length,
                              nonAcquis: studentGrades.filter(g => g.level === "Non acquis").length,
                              total: studentGrades.length
                            };
                            
                            return (
                              <TableRow key={student._id} hover>
                                <TableCell>
                                  <Typography fontWeight="medium">
                                    {student.fullName}
                                  </Typography>
                                </TableCell>
                                <TableCell align="center">
                                  <Chip
                                    label={stats.acquis}
                                    size="small"
                                    color="success"
                                    variant="outlined"
                                  />
                                </TableCell>
                                <TableCell align="center">
                                  <Chip
                                    label={stats.enCours}
                                    size="small"
                                    color="warning"
                                    variant="outlined"
                                  />
                                </TableCell>
                                <TableCell align="center">
                                  <Chip
                                    label={stats.nonAcquis}
                                    size="small"
                                    color="error"
                                    variant="outlined"
                                  />
                                </TableCell>
                                <TableCell>
                                  <Box>
                                    <LinearProgress 
                                      variant="determinate" 
                                      value={stats.total > 0 ? (stats.acquis / stats.total) * 100 : 0}
                                      sx={{ mb: 1 }}
                                    />
                                    <Typography variant="body2" color="text.secondary">
                                      {stats.total > 0 ? Math.round((stats.acquis / stats.total) * 100) : 0}%
                                    </Typography>
                                  </Box>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Box>
        )}

        {/* VUE ÉLÈVE */}
        {activeTab === "eleve" && selectedStudent && (
          <Box>
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={4}>
                  <Box display="flex" alignItems="center" gap={3}>
                    <Avatar sx={{ width: 64, height: 64, bgcolor: 'primary.main', fontSize: 24 }}>
                      {selectedStudent.fullName.charAt(0)}
                    </Avatar>
                    <Box>
                      <Typography variant="h5" fontWeight="bold" gutterBottom>
                        {selectedStudent.fullName}
                      </Typography>
                      <Box display="flex" alignItems="center" gap={2} color="text.secondary">
                        <Typography>{selectedStudent.age} ans</Typography>
                        <Typography>•</Typography>
                        <Typography>{FRENCH_CLASSES.find(c => c.id === selectedStudent.classroom)?.name}</Typography>
                        <Typography>•</Typography>
                        <Typography>{studentGrades.length} évaluation{studentGrades.length > 1 ? 's' : ''}</Typography>
                      </Box>
                    </Box>
                  </Box>
                  
                  <Box display="flex" gap={2}>
                    <Button 
                      variant="outlined"
                      startIcon={<PrintIcon />}
                    >
                      PDF
                    </Button>
                    <Button 
                      variant="contained"
                      startIcon={<AddIcon />}
                      onClick={() => {
                        setGradeForm({
                          ...gradeForm,
                          studentId: selectedStudent._id,
                          domain: "Français",
                          competence: "",
                          evaluation: ""
                        });
                      }}
                    >
                      Nouvelle évaluation
                    </Button>
                  </Box>
                </Box>

                <Tabs 
                  value={selectedEvaluation || "informations"}
                  onChange={(e, newValue) => setSelectedEvaluation(newValue)}
                  sx={{ mb: 3 }}
                >
                  <Tab value="informations" label="Informations" />
                  <Tab value="historique" label="Historique des évaluations" />
                </Tabs>

                {/* Informations */}
                {(!selectedEvaluation || selectedEvaluation === "informations") && (
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={6}>
                      <Card variant="outlined">
                        <CardContent>
                          <Typography variant="h6" gutterBottom>
                            Informations
                          </Typography>
                          
                          <Box sx={{ '& > *': { mb: 2 } }}>
                            <Box>
                              <Typography variant="caption" color="text.secondary">
                                Parent
                              </Typography>
                              <Typography>
                                {selectedStudent.parent?.name || "—"}
                              </Typography>
                            </Box>
                            
                            <Box>
                              <Typography variant="caption" color="text.secondary">
                                Email parent
                              </Typography>
                              <Typography>
                                {selectedStudent.parent?.email || "—"}
                              </Typography>
                            </Box>
                            
                            <Box>
                              <Typography variant="caption" color="text.secondary">
                                Classe
                              </Typography>
                              <Typography>
                                {FRENCH_CLASSES.find(c => c.id === selectedStudent.classroom)?.name}
                              </Typography>
                            </Box>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Card variant="outlined">
                        <CardContent>
                          <Typography variant="h6" gutterBottom>
                            Statistiques
                          </Typography>
                          
                          <Grid container spacing={2} sx={{ mb: 3 }}>
                            <Grid item xs={4}>
                              <Card sx={{ textAlign: 'center', bgcolor: 'success.50' }}>
                                <CardContent>
                                  <Typography variant="h4" color="success.main" fontWeight="bold">
                                    {studentGrades.filter(g => g.level === "Acquis").length}
                                  </Typography>
                                  <Typography variant="body2" color="text.secondary">
                                    Acquis
                                  </Typography>
                                </CardContent>
                              </Card>
                            </Grid>
                            
                            <Grid item xs={4}>
                              <Card sx={{ textAlign: 'center', bgcolor: 'warning.50' }}>
                                <CardContent>
                                  <Typography variant="h4" color="warning.main" fontWeight="bold">
                                    {studentGrades.filter(g => g.level === "En cours").length}
                                  </Typography>
                                  <Typography variant="body2" color="text.secondary">
                                    En cours
                                  </Typography>
                                </CardContent>
                              </Card>
                            </Grid>
                            
                            <Grid item xs={4}>
                              <Card sx={{ textAlign: 'center', bgcolor: 'error.50' }}>
                                <CardContent>
                                  <Typography variant="h4" color="error.main" fontWeight="bold">
                                    {studentGrades.filter(g => g.level === "Non acquis").length}
                                  </Typography>
                                  <Typography variant="body2" color="text.secondary">
                                    Non acquis
                                  </Typography>
                                </CardContent>
                              </Card>
                            </Grid>
                          </Grid>
                          
                          <Box>
                            <Box display="flex" justifyContent="space-between" mb={1}>
                              <Typography variant="caption" color="text.secondary">
                                Progression générale
                              </Typography>
                              <Typography variant="body2" fontWeight="medium">
                                {studentGrades.length > 0 
                                  ? Math.round((studentGrades.filter(g => g.level === "Acquis").length / studentGrades.length) * 100) 
                                  : 0}%
                              </Typography>
                            </Box>
                            <LinearProgress 
                              variant="determinate" 
                              value={studentGrades.length > 0 
                                ? (studentGrades.filter(g => g.level === "Acquis").length / studentGrades.length) * 100 
                                : 0}
                            />
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  </Grid>
                )}

                {/* Historique des évaluations */}
                {selectedEvaluation === "historique" && (
                  <Box>
                    {studentGrades.length === 0 ? (
                      <Box textAlign="center" py={4}>
                        <AssessmentIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                        <Typography color="text.secondary">
                          Aucune évaluation pour cet élève
                        </Typography>
                      </Box>
                    ) : (
                      <List>
                        {studentGrades.map(grade => (
                          <React.Fragment key={grade._id}>
                            <ListItem alignItems="flex-start">
                              <ListItemAvatar>
                                <Avatar sx={{ bgcolor: 
                                  grade.level === "Acquis" ? 'success.main' :
                                  grade.level === "En cours" ? 'warning.main' : 'error.main'
                                }}>
                                  {grade.domain.charAt(0)}
                                </Avatar>
                              </ListItemAvatar>
                              <ListItemText
                                primary={
                                  <Box display="flex" justifyContent="space-between" alignItems="center">
                                    <Typography variant="subtitle1" fontWeight="medium">
                                      {grade.domain} - {grade.competence}
                                    </Typography>
                                    <Chip
                                      label={grade.level}
                                      size="small"
                                      color={
                                        grade.level === "Acquis" ? 'success' :
                                        grade.level === "En cours" ? 'warning' : 'error'
                                      }
                                    />
                                  </Box>
                                }
                                secondary={
                                  <>
                                    <Typography variant="body2" color="text.primary" paragraph>
                                      {grade.evaluation}
                                    </Typography>
                                    {grade.comment && (
                                      <Typography variant="body2" color="text.secondary" paragraph>
                                        {grade.comment}
                                      </Typography>
                                    )}
                                    <Typography variant="caption" color="text.secondary">
                                      Évalué le {new Date(grade.date).toLocaleDateString()}
                                    </Typography>
                                  </>
                                }
                              />
                            </ListItem>
                            <Divider variant="inset" />
                          </React.Fragment>
                        ))}
                      </List>
                    )}
                  </Box>
                )}
              </CardContent>
            </Card>

            {/* Formulaire d'évaluation */}
            {gradeForm.studentId === selectedStudent._id && (
              <Card>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Nouvelle évaluation
                  </Typography>
                  
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <FormControl fullWidth sx={{ mb: 2 }}>
                        <InputLabel>Domaine *</InputLabel>
                        <Select
                          value={gradeForm.domain}
                          label="Domaine *"
                          onChange={(e) => setGradeForm({...gradeForm, domain: e.target.value, competence: ""})}
                        >
                          <MenuItem value="Français">Français</MenuItem>
                          <MenuItem value="Mathématiques">Mathématiques</MenuItem>
                          <MenuItem value="Sciences">Sciences</MenuItem>
                          <MenuItem value="Autre">Autre</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="Compétence"
                        value={gradeForm.competence}
                        onChange={(e) => setGradeForm({...gradeForm, competence: e.target.value})}
                        sx={{ mb: 2 }}
                      />
                    </Grid>
                    
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Évaluation *"
                        value={gradeForm.evaluation}
                        onChange={(e) => setGradeForm({...gradeForm, evaluation: e.target.value})}
                        required
                        sx={{ mb: 2 }}
                      />
                    </Grid>
                    
                    <Grid item xs={12}>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Niveau d'acquisition *
                      </Typography>
                      <Grid container spacing={2} sx={{ mb: 2 }}>
                        {["Acquis", "En cours", "Non acquis"].map((level) => (
                          <Grid item xs={4} key={level}>
                            <Button
                              fullWidth
                              variant={gradeForm.level === level ? "contained" : "outlined"}
                              color={
                                level === "Acquis" ? "success" :
                                level === "En cours" ? "warning" : "error"
                              }
                              onClick={() => setGradeForm({...gradeForm, level})}
                            >
                              {level}
                            </Button>
                          </Grid>
                        ))}
                      </Grid>
                    </Grid>
                    
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Commentaire"
                        multiline
                        rows={3}
                        value={gradeForm.comment}
                        onChange={(e) => setGradeForm({...gradeForm, comment: e.target.value})}
                        sx={{ mb: 2 }}
                      />
                    </Grid>
                    
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Date"
                        type="date"
                        value={gradeForm.date}
                        onChange={(e) => setGradeForm({...gradeForm, date: e.target.value})}
                        InputLabelProps={{ shrink: true }}
                        sx={{ mb: 2 }}
                      />
                    </Grid>
                    
                    <Grid item xs={12}>
                      <Box display="flex" gap={2}>
                        <Button
                          variant="contained"
                          color="success"
                          onClick={saveGrade}
                          disabled={loading || !gradeForm.evaluation}
                          sx={{ flex: 1 }}
                        >
                          {loading ? "Enregistrement..." : "Enregistrer l'évaluation"}
                        </Button>
                        
                        <Button
                          variant="outlined"
                          onClick={() => setGradeForm({...gradeForm, studentId: ""})}
                          sx={{ flex: 1 }}
                        >
                          Annuler
                        </Button>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            )}
          </Box>
        )}
      </Box>

      {/* Snackbar pour notifications */}
      <Snackbar
        open={!!success}
        autoHideDuration={3000}
        onClose={() => setSuccess("")}
      >
        <Alert severity="success" onClose={() => setSuccess("")}>
          {success}
        </Alert>
      </Snackbar>
    </Box>
  );
}