import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import api from "../services/api";
import {
  Box, Grid, Typography, Card, CardContent, Button, Avatar, List, ListItem,
  ListItemText, ListItemAvatar, Divider, Chip, LinearProgress, IconButton,
  Snackbar, Alert, Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Paper, Tabs, Tab, useTheme, useMediaQuery, CircularProgress,
  Badge, Drawer, ListItemIcon, TextField, Select, MenuItem, FormControl,
  InputLabel, Dialog, DialogTitle, DialogContent, DialogActions, Tooltip,
  Accordion, AccordionSummary, AccordionDetails, FormHelperText
} from "@mui/material";

import {
  Person as PersonIcon,
  People as PeopleIcon,
  School as SchoolIcon,
  Dashboard as DashboardIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Notifications as NotificationsIcon,
  Search as SearchIcon,
  Home as HomeIcon,
  ChevronRight as ChevronRightIcon,
  CalendarToday as CalendarIcon,
  TrendingUp as TrendingUpIcon,
  Menu as MenuIcon,
  Assessment as AssessmentIcon,
  Class as ClassIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
  Error as ErrorIcon,
  Print as PrintIcon,
  Download as DownloadIcon,
  Settings as SettingsIcon,
  Book as BookIcon,
  Calculate as CalculateIcon,
  ExpandMore as ExpandMoreIcon
} from "@mui/icons-material";

// 📚 Structure des évaluations par matière et compétence
const EVALUATION_STRUCTURE = {
  "CP": {
    "Français": {
      "Lecture": [
        "Lire des syllabes simples",
        "Lire des mots réguliers",
        "Lire une phrase simple"
      ],
      "Écriture": [
        "Copier des syllabes",
        "Écrire sous la dictée",
        "Écrire une phrase simple"
      ],
      "Compréhension": [
        "Comprendre une consigne",
        "Répondre à une question simple"
      ]
    },
    "Mathématiques": {
      "Numération": [
        "Lire les nombres jusqu'à 20",
        "Écrire les nombres",
        "Comparer des nombres"
      ],
      "Calcul": [
        "Ajouter des nombres",
        "Soustraire des nombres"
      ]
    }
  }
};

const FRENCH_CLASSES = [
  { id: "CP", name: "Cours Préparatoire (CP)", level: "Élémentaire", color: "#87CEEB" },
  { id: "CE1", name: "Cours Élémentaire 1 (CE1)", level: "Élémentaire", color: "#9370DB" },
  { id: "CE2", name: "Cours Élémentaire 2 (CE2)", level: "Élémentaire", color: "#FFA07A" },
  { id: "CM1", name: "Cours Moyen 1 (CM1)", level: "Élémentaire", color: "#20B2AA" },
  { id: "CM2", name: "Cours Moyen 2 (CM2)", level: "Élémentaire", color: "#778899" }
];

export default function TeacherDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);
  
  // États principaux
  const [teacher, setTeacher] = useState(null);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  // Navigation
  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [viewMode, setViewMode] = useState("eleves");
  
  // Formulaire d'évaluation
  const [showGradeModal, setShowGradeModal] = useState(false);
  const [editGradeId, setEditGradeId] = useState(null);
  const [gradeForm, setGradeForm] = useState({
    studentId: "",
    subject: "Français",
    domain: "Lecture",
    competence: "",
    evaluation: "",
    note: 10,
    type: "Contrôle",
    comment: "",
    date: new Date().toISOString().split('T')[0]
  });

  // ✅ Charger les données d'une classe
  const loadClassData = useCallback(async (classId) => {
    try {
      console.log(`📚 Chargement des données pour la classe: ${classId}`);
      
      // Élèves de la classe
      const studentsRes = await api.get(`/teachers/classes/${classId}/students`);
      setStudents(studentsRes.data);
      console.log(`✅ ${studentsRes.data.length} élèves trouvés`);
      
      // Notes de la classe
      const gradesRes = await api.get(`/teachers/classes/${classId}/grades`);
      setGrades(gradesRes.data);
      console.log(`✅ ${gradesRes.data.length} évaluations trouvées`);
      
    } catch (error) {
      console.error("❌ Erreur chargement classe:", error);
      setError("Impossible de charger les élèves de cette classe");
    }
  }, []);

  // ✅ Charger toutes les données
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      
      // 1. Profil enseignant
      const teacherRes = await api.get("/teachers/me");
      setTeacher(teacherRes.data);
      
      // 2. Classes de l'enseignant
      const classesRes = await api.get("/teachers/me/classes");
      setClasses(classesRes.data);
      
      if (classesRes.data.length > 0 && !selectedClass) {
        setSelectedClass(classesRes.data[0]);
        await loadClassData(classesRes.data[0]._id);
      } else if (selectedClass) {
        await loadClassData(selectedClass._id);
      }
      
    } catch (error) {
      console.error("Erreur chargement:", error);
      setError("Impossible de charger les données");
    } finally {
      setLoading(false);
    }
  }, [selectedClass, loadClassData]);

  // ✅ Vérification authentification
  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (user.role !== "teacher" && user.role !== "admin") {
      navigate("/");
      return;
    }
    fetchData();
  }, [user, navigate, fetchData]);

  // ✅ Navigation
  const handleSelectClass = (classItem) => {
    setSelectedClass(classItem);
    setActiveTab("classe");
    setSelectedStudent(null);
    setViewMode("eleves");
    loadClassData(classItem._id);
  };

  const handleSelectStudent = (student) => {
    setSelectedStudent(student);
    setActiveTab("eleve");
  };

  const handleBackToDashboard = () => {
    setSelectedClass(null);
    setSelectedStudent(null);
    setActiveTab("dashboard");
  };

  // ✅ Gestion des évaluations
  const handleOpenGradeModal = (studentId = "", subject = "Français", domain = "", competence = "", evaluation = "") => {
    setGradeForm({
      studentId: studentId,
      subject: subject,
      domain: domain,
      competence: competence,
      evaluation: evaluation,
      note: 10,
      type: "Contrôle",
      comment: "",
      date: new Date().toISOString().split('T')[0]
    });
    setEditGradeId(null);
    setShowGradeModal(true);
  };

  const handleEditGrade = (grade) => {
    setGradeForm({
      studentId: grade.student?._id || grade.student,
      subject: grade.subject || "Français",
      domain: grade.domain || "",
      competence: grade.competence || "",
      evaluation: grade.evaluation || "",
      note: grade.note || 10,
      type: grade.type || "Contrôle",
      comment: grade.comment || "",
      date: grade.date ? grade.date.split('T')[0] : new Date().toISOString().split('T')[0]
    });
    setEditGradeId(grade._id);
    setShowGradeModal(true);
  };

  const saveGrade = async () => {
    try {
      setLoading(true);
      
      const gradeData = {
        student: gradeForm.studentId,
        subject: gradeForm.subject,
        domain: gradeForm.domain,
        competence: gradeForm.competence,
        evaluation: gradeForm.evaluation,
        note: parseInt(gradeForm.note),
        type: gradeForm.type,
        comment: gradeForm.comment,
        date: gradeForm.date
      };
      
      if (editGradeId) {
        await api.put(`/grades/${editGradeId}`, gradeData);
        setSuccess("Évaluation modifiée avec succès");
      } else {
        await api.post("/teachers/grades", gradeData);
        setSuccess("Évaluation ajoutée avec succès");
      }
      
      setShowGradeModal(false);
      if (selectedClass) {
        await loadClassData(selectedClass._id);
      }
      
    } catch (error) {
      console.error("Erreur sauvegarde:", error);
      setError("Erreur lors de l'enregistrement");
    } finally {
      setLoading(false);
    }
  };

  const deleteGrade = async (gradeId) => {
    if (!window.confirm("Supprimer cette évaluation ?")) return;
    try {
      await api.delete(`/teachers/grades/${gradeId}`);
      setSuccess("Évaluation supprimée");
      if (selectedClass) {
        await loadClassData(selectedClass._id);
      }
    } catch {
      setError("Erreur lors de la suppression");
    }
  };

  // ✅ Statistiques
  const stats = {
    totalStudents: students.length,
    totalGrades: grades.length,
    acquired: grades.filter(g => g.level === "Acquis" || g.level === "Très bien acquis").length,
    inProgress: grades.filter(g => g.level === "En cours d'acquisition").length,
    notAcquired: grades.filter(g => g.level === "Non acquis").length,
    avgGrade: grades.length > 0 
      ? (grades.reduce((sum, g) => sum + (g.note || 0), 0) / grades.length).toFixed(1)
      : "0.0",
    successRate: grades.length > 0 
      ? Math.round((grades.filter(g => g.level === "Acquis" || g.level === "Très bien acquis").length / grades.length) * 100)
      : 0
  };

  // ✅ Notes d'un élève spécifique
  const studentGrades = selectedStudent 
    ? grades.filter(g => g.student === selectedStudent._id)
    : [];

  // ✅ Statistiques par matière
  const getSubjectStats = (subject) => {
    const subjectGrades = grades.filter(g => g.subject === subject);
    const count = subjectGrades.length;
    
    const acquired = subjectGrades.filter(g => 
      g.level === "Acquis" || g.level === "Très bien acquis"
    ).length;
    
    const inProgress = subjectGrades.filter(g => 
      g.level === "En cours d'acquisition"
    ).length;
    
    const notAcquired = subjectGrades.filter(g => 
      g.level === "Non acquis"
    ).length;
    
    const successRate = count > 0 ? Math.round((acquired / count) * 100) : 0;
    
    return { count, acquired, inProgress, notAcquired, successRate };
  };

  // ✅ Statistiques d'un élève
  const getStudentStats = (studentId) => {
    const studentGradesList = grades.filter(g => g.student === studentId);
    const count = studentGradesList.length;
    
    return {
      count,
      acquired: studentGradesList.filter(g => g.level === "Acquis" || g.level === "Très bien acquis").length,
      inProgress: studentGradesList.filter(g => g.level === "En cours d'acquisition").length,
      notAcquired: studentGradesList.filter(g => g.level === "Non acquis").length,
      avg: count > 0 
        ? (studentGradesList.reduce((sum, g) => sum + (g.note || 0), 0) / count).toFixed(1)
        : "N/A"
    };
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh',  }}>
        <CircularProgress size={60} />
        <Typography sx={{ ml: 2 }}>Chargement de votre espace enseignant...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f5f5f5', pt: '70px' }}>
      
      {/* SIDEBAR */}
      <Drawer
        variant={isMobile ? "temporary" : "permanent"}
        open={isMobile ? drawerOpen : true}
        onClose={() => setDrawerOpen(false)}
        sx={{
          width: 300,
          flexShrink: 0,
          '& .MuiDrawer-paper': { 
            width: 300, 
            boxSizing: 'border-box', 
            bgcolor: 'white',
            borderRight: '1px solid #e0e0e0',
            p: 3
          }
        }}
      >
        {/* Profil enseignant */}
        <Box display="flex" alignItems="center" mb={4}>
          <Avatar sx={{ bgcolor: '#1976d2', width: 50, height: 50, mr: 2 }}>
            {teacher?.name?.charAt(0) || 'P'}
          </Avatar>
          <Box>
            <Typography variant="subtitle1" fontWeight="bold">
              {teacher?.name || "Enseignant"}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {teacher?.email}
            </Typography>
            <Chip 
              label="Professeur" 
              size="small" 
              sx={{ mt: 0.5, bgcolor: '#e3f2fd', color: '#1976d2' }} 
            />
          </Box>
        </Box>

        {/* Navigation principale */}
        <List>
          <ListItem 
            button 
            selected={activeTab === "dashboard"}
            onClick={() => { 
              handleBackToDashboard(); 
              if(isMobile) setDrawerOpen(false); 
            }}
            sx={{ borderRadius: 2, mb: 0.5 }}
          >
            <ListItemIcon><DashboardIcon color={activeTab === "dashboard" ? "primary" : "inherit"} /></ListItemIcon>
            <ListItemText primary="Tableau de bord" />
          </ListItem>
          
          {selectedClass && (
            <ListItem 
              button 
              selected={activeTab === "classe"}
              onClick={() => { 
                setActiveTab("classe"); 
                if(isMobile) setDrawerOpen(false); 
              }}
              sx={{ borderRadius: 2, mb: 0.5, bgcolor: activeTab === "classe" ? '#e3f2fd' : 'transparent' }}
            >
              <ListItemIcon><ClassIcon color={activeTab === "classe" ? "primary" : "inherit"} /></ListItemIcon>
              <ListItemText primary={selectedClass.name} />
            </ListItem>
          )}
          
          {selectedStudent && (
            <ListItem 
              button 
              selected={activeTab === "eleve"}
              onClick={() => { 
                setActiveTab("eleve"); 
                if(isMobile) setDrawerOpen(false); 
              }}
              sx={{ borderRadius: 2, mb: 0.5, bgcolor: activeTab === "eleve" ? '#e3f2fd' : 'transparent' }}
            >
              <ListItemIcon><PersonIcon color={activeTab === "eleve" ? "primary" : "inherit"} /></ListItemIcon>
              <ListItemText primary={selectedStudent.fullName} />
            </ListItem>
          )}
        </List>

        <Divider sx={{ my: 2 }} />
        
        {/* Liste des classes */}
        <Typography variant="caption" sx={{ px: 2, color: 'text.secondary', fontWeight: 'bold' }}>
          MES CLASSES ({classes.length})
        </Typography>
        
        <List dense sx={{ mt: 1 }}>
          {classes.map(cls => (
            <ListItem 
              key={cls._id}
              button 
              selected={selectedClass?._id === cls._id}
              onClick={() => handleSelectClass(cls)}
              sx={{ borderRadius: 2, mb: 0.5 }}
            >
              <ListItemAvatar>
                <Avatar sx={{ 
                  bgcolor: selectedClass?._id === cls._id ? '#1976d2' : '#e3f2fd', 
                  color: selectedClass?._id === cls._id ? 'white' : '#1976d2' 
                }}>
                  {cls.name?.charAt(0)}
                </Avatar>
              </ListItemAvatar>
              <ListItemText 
                primary={cls.name}
                secondary={`${cls.level || 'Élémentaire'} • ${cls.studentCount || 0} élèves`}
                primaryTypographyProps={{ fontWeight: selectedClass?._id === cls._id ? 'bold' : 'normal' }}
              />
            </ListItem>
          ))}
        </List>
        
        {/* Déconnexion */}
        <Box sx={{ position: 'absolute', bottom: 20, left: 20, right: 20 }}>
          <Button 
            fullWidth 
            variant="outlined" 
            color="error"
            onClick={logout}
            sx={{ borderRadius: 2 }}
          >
            Déconnexion
          </Button>
        </Box>
      </Drawer>

      {/* MAIN CONTENT */}
      <Box component="main" sx={{ flexGrow: 1, p: 3, ml: isMobile ? 0 : '300px' }}>
        
        {/* HEADER */}
        <Box sx={{ mb: 4 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Box display="flex" alignItems="center" gap={2}>
              {isMobile && (
                <IconButton onClick={() => setDrawerOpen(true)}>
                  <MenuIcon />
                </IconButton>
              )}
              <Box>
                <Typography variant="h4" fontWeight="bold" color="#1976d2">
                  {activeTab === "dashboard" && "Tableau de bord"}
                  {activeTab === "classe" && selectedClass?.name}
                  {activeTab === "eleve" && selectedStudent?.fullName}
                </Typography>
                <Typography color="text.secondary" variant="body1">
                  {activeTab === "dashboard" && `Bienvenue, ${teacher?.name || 'Enseignant'}`}
                  {activeTab === "classe" && `${students.length} élèves • ${grades.length} évaluations`}
                  {activeTab === "eleve" && `Suivi individuel - ${selectedStudent?.age || ''} ans`}
                </Typography>
              </Box>
            </Box>
            
            <Box display="flex" alignItems="center" gap={2}>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleOpenGradeModal()}
                sx={{ borderRadius: 2, textTransform: 'none' }}
              >
                Nouvelle évaluation
              </Button>
              <IconButton sx={{ bgcolor: 'white', boxShadow: 1 }}>
                <Badge badgeContent={0} color="error">
                  <NotificationsIcon />
                </Badge>
              </IconButton>
            </Box>
          </Box>

          {/* Fil d'Ariane */}
          <Box sx={{ display: 'flex', alignItems: 'center', mt: 2, color: 'text.secondary' }}>
            <Button startIcon={<HomeIcon />} onClick={handleBackToDashboard} color="inherit" sx={{ textTransform: 'none' }}>
              Accueil
            </Button>
            {selectedClass && (
              <>
                <ChevronRightIcon fontSize="small" />
                <Button onClick={() => { setSelectedStudent(null); setActiveTab("classe"); }} color="inherit" sx={{ textTransform: 'none' }}>
                  {selectedClass.name}
                </Button>
              </>
            )}
            {selectedStudent && (
              <>
                <ChevronRightIcon fontSize="small" />
                <Typography color="primary">{selectedStudent.fullName}</Typography>
              </>
            )}
          </Box>
        </Box>

        {/* Messages */}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
            {error}
          </Alert>
        )}
        {success && (
          <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess("")}>
            {success}
          </Alert>
        )}

        {/* PAGE 1: TABLEAU DE BORD */}
        {activeTab === "dashboard" && (
          <Box>
            {/* Cartes de statistiques */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ borderRadius: 3, boxShadow: 2 }}>
                  <CardContent>
                    <Box display="flex" justifyContent="space-between">
                      <Box>
                        <Typography color="text.secondary" variant="body2">MES CLASSES</Typography>
                        <Typography variant="h3" fontWeight="bold">{classes.length}</Typography>
                      </Box>
                      <Avatar sx={{ bgcolor: '#1976d2', width: 56, height: 56 }}>
                        <ClassIcon />
                      </Avatar>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ borderRadius: 3, boxShadow: 2 }}>
                  <CardContent>
                    <Box display="flex" justifyContent="space-between">
                      <Box>
                        <Typography color="text.secondary" variant="body2">ÉLÈVES</Typography>
                        <Typography variant="h3" fontWeight="bold">{students.length}</Typography>
                      </Box>
                      <Avatar sx={{ bgcolor: '#2e7d32', width: 56, height: 56 }}>
                        <PeopleIcon />
                      </Avatar>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ borderRadius: 3, boxShadow: 2 }}>
                  <CardContent>
                    <Box display="flex" justifyContent="space-between">
                      <Box>
                        <Typography color="text.secondary" variant="body2">ÉVALUATIONS</Typography>
                        <Typography variant="h3" fontWeight="bold">{grades.length}</Typography>
                      </Box>
                      <Avatar sx={{ bgcolor: '#ed6c02', width: 56, height: 56 }}>
                        <AssessmentIcon />
                      </Avatar>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ borderRadius: 3, boxShadow: 2 }}>
                  <CardContent>
                    <Box display="flex" justifyContent="space-between">
                      <Box>
                        <Typography color="text.secondary" variant="body2">RÉUSSITE</Typography>
                        <Typography variant="h3" fontWeight="bold">{stats.successRate}%</Typography>
                      </Box>
                      <Avatar sx={{ bgcolor: '#9c27b0', width: 56, height: 56 }}>
                        <TrendingUpIcon />
                      </Avatar>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Mes classes */}
            <Card sx={{ borderRadius: 3, boxShadow: 2, mb: 4 }}>
              <CardContent>
                <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ mb: 3 }}>
                  Mes classes
                </Typography>
                {classes.length === 0 ? (
                  <Box textAlign="center" py={4}>
                    <SchoolIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
                    <Typography color="text.secondary" variant="h6">
                      Aucune classe assignée
                    </Typography>
                    <Typography color="text.secondary" variant="body2">
                      Contactez l'administrateur pour assigner vos classes
                    </Typography>
                  </Box>
                ) : (
                  <Grid container spacing={3}>
                    {classes.map(cls => (
                      <Grid item xs={12} sm={6} md={4} key={cls._id}>
                        <Card 
                          sx={{ 
                            cursor: 'pointer', 
                            transition: '0.2s',
                            '&:hover': { transform: 'translateY(-4px)', boxShadow: 6 },
                            border: '1px solid #e0e0e0'
                          }}
                          onClick={() => handleSelectClass(cls)}
                        >
                          <CardContent>
                            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                              <Typography variant="h5" fontWeight="bold">
                                {cls.name}
                              </Typography>
                              <Avatar sx={{ bgcolor: '#87CEEB', width: 48, height: 48 }}>
                                {cls.name?.charAt(0)}
                              </Avatar>
                            </Box>
                            <Typography color="text.secondary" gutterBottom>
                              {cls.level || 'Élémentaire'}
                            </Typography>
                            <Divider sx={{ my: 2 }} />
                            <Box display="flex" justifyContent="space-between">
                              <Typography variant="body2" color="text.secondary">Élèves:</Typography>
                              <Typography fontWeight="bold">{cls.studentCount || 0}</Typography>
                            </Box>
                            <Box display="flex" justifyContent="space-between" mt={1}>
                              <Typography variant="body2" color="text.secondary">Évaluations:</Typography>
                              <Typography fontWeight="bold">{grades.filter(g => g.class === cls._id).length}</Typography>
                            </Box>
                            <Button 
                              fullWidth 
                              variant="outlined" 
                              sx={{ mt: 2, borderRadius: 2 }}
                              endIcon={<ChevronRightIcon />}
                            >
                              Gérer la classe
                            </Button>
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                )}
              </CardContent>
            </Card>
          </Box>
        )}

        {/* PAGE 2: VUE CLASSE */}
        {activeTab === "classe" && selectedClass && (
          <Box>
            {/* En-tête de classe */}
            <Card sx={{ borderRadius: 3, boxShadow: 2, mb: 3 }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Box display="flex" alignItems="center" gap={2}>
                    <Avatar sx={{ bgcolor: '#1976d2', width: 64, height: 64 }}>
                      {selectedClass.name?.charAt(0)}
                    </Avatar>
                    <Box>
                      <Typography variant="h4" fontWeight="bold">
                        {selectedClass.name}
                      </Typography>
                      <Typography color="text.secondary" variant="body1">
                        {students.length} élèves • {grades.length} évaluations
                      </Typography>
                    </Box>
                  </Box>
                  <Button 
                    variant="contained" 
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenGradeModal()}
                    sx={{ borderRadius: 2 }}
                  >
                    Nouvelle évaluation
                  </Button>
                </Box>
              </CardContent>
            </Card>

            {/* Onglets */}
            <Tabs 
              value={viewMode} 
              onChange={(e, v) => setViewMode(v)} 
              sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
              indicatorColor="primary"
              textColor="primary"
            >
              <Tab value="eleves" label="Élèves" icon={<PeopleIcon />} iconPosition="start" />
              <Tab value="evaluations" label="Évaluations" icon={<AssessmentIcon />} iconPosition="start" />
              <Tab value="resultats" label="Résultats" icon={<TrendingUpIcon />} iconPosition="start" />
            </Tabs>

            {/* TAB ÉLÈVES */}
            {viewMode === "eleves" && (
              <Grid container spacing={3}>
                {students.length === 0 ? (
                  <Grid item xs={12}>
                    <Box textAlign="center" py={4}>
                      <PeopleIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
                      <Typography color="text.secondary" variant="h6">
                        Aucun élève dans cette classe
                      </Typography>
                    </Box>
                  </Grid>
                ) : (
                  students.map(student => {
                    const studentStats = getStudentStats(student._id);
                    
                    return (
                      <Grid item xs={12} sm={6} md={4} key={student._id}>
                        <Card 
                          sx={{ 
                            borderRadius: 3, 
                            boxShadow: 2,
                            cursor: 'pointer',
                            transition: '0.2s',
                            '&:hover': { transform: 'translateY(-4px)', boxShadow: 6 }
                          }}
                          onClick={() => handleSelectStudent(student)}
                        >
                          <CardContent>
                            <Box display="flex" alignItems="center" gap={2} mb={2}>
                              <Avatar sx={{ bgcolor: '#1976d2', width: 56, height: 56 }}>
                                {student.fullName?.charAt(0)}
                              </Avatar>
                              <Box>
                                <Typography variant="h6" fontWeight="bold">
                                  {student.fullName}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  {student.age} ans
                                </Typography>
                              </Box>
                            </Box>
                            <Divider sx={{ my: 2 }} />
                            
                            {/* Statistiques par niveau */}
                            <Box sx={{ mb: 2 }}>
                              <Box display="flex" justifyContent="space-between" mb={0.5}>
                                <Typography variant="body2" color="success.main">✅ Acquis</Typography>
                                <Typography variant="body2" fontWeight="bold">{studentStats.acquired}</Typography>
                              </Box>
                              <Box display="flex" justifyContent="space-between" mb={0.5}>
                                <Typography variant="body2" color="warning.main">⏳ En cours</Typography>
                                <Typography variant="body2" fontWeight="bold">{studentStats.inProgress}</Typography>
                              </Box>
                              <Box display="flex" justifyContent="space-between" mb={0.5}>
                                <Typography variant="body2" color="error.main">❌ Non acquis</Typography>
                                <Typography variant="body2" fontWeight="bold">{studentStats.notAcquired}</Typography>
                              </Box>
                            </Box>
                            
                            <Box display="flex" justifyContent="space-between" mb={2}>
                              <Typography variant="body2" color="text.secondary">Moyenne:</Typography>
                              <Typography fontWeight="bold" color={studentStats.avg >= 12 ? 'success.main' : 'warning.main'}>
                                {studentStats.avg}/20
                              </Typography>
                            </Box>
                            
                            <Button 
                              fullWidth 
                              variant="outlined"
                              startIcon={<AddIcon />}
                              onClick={(e) => { 
                                e.stopPropagation(); 
                                handleOpenGradeModal(student._id); 
                              }}
                              sx={{ borderRadius: 2 }}
                            >
                              Évaluer
                            </Button>
                          </CardContent>
                        </Card>
                      </Grid>
                    );
                  })
                )}
              </Grid>
            )}

            {/* TAB ÉVALUATIONS */}
            {viewMode === "evaluations" && (
              <Card sx={{ borderRadius: 3, boxShadow: 2 }}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                    <Typography variant="h5" fontWeight="bold">
                      Liste des évaluations
                    </Typography>
                    <Button 
                      variant="contained" 
                      startIcon={<AddIcon />}
                      onClick={() => handleOpenGradeModal()}
                    >
                      Nouvelle évaluation
                    </Button>
                  </Box>
                  
                  {grades.length === 0 ? (
                    <Box textAlign="center" py={4}>
                      <AssessmentIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
                      <Typography color="text.secondary" variant="h6">
                        Aucune évaluation
                      </Typography>
                      <Typography color="text.secondary">
                        Commencez par créer une évaluation
                      </Typography>
                      <Button 
                        variant="contained" 
                        startIcon={<AddIcon />}
                        onClick={() => handleOpenGradeModal()}
                        sx={{ mt: 2 }}
                      >
                        Nouvelle évaluation
                      </Button>
                    </Box>
                  ) : (
                    <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                      <Table>
                        <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                          <TableRow>
                            <TableCell>Date</TableCell>
                            <TableCell>Élève</TableCell>
                            <TableCell>Matière</TableCell>
                            <TableCell>Évaluation</TableCell>
                            <TableCell align="center">Note</TableCell>
                            <TableCell align="center">Niveau</TableCell>
                            <TableCell align="center">Actions</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {grades.map(grade => (
                            <TableRow key={grade._id} hover>
                              <TableCell>{new Date(grade.date).toLocaleDateString('fr-FR')}</TableCell>
                              <TableCell>
                                <Typography fontWeight="medium">{grade.student?.fullName}</Typography>
                              </TableCell>
                              <TableCell>{grade.subject}</TableCell>
                              <TableCell>{grade.evaluation}</TableCell>
                              <TableCell align="center">
                                <Chip 
                                  label={`${grade.note}/20`}
                                  size="small"
                                  color={grade.note >= 12 ? 'success' : grade.note >= 10 ? 'warning' : 'error'}
                                  sx={{ fontWeight: 'bold' }}
                                />
                              </TableCell>
                              <TableCell align="center">
                                <Chip 
                                  label={grade.level}
                                  size="small"
                                  color={
                                    grade.level === 'Très bien acquis' || grade.level === 'Acquis' ? 'success' :
                                    grade.level === 'En cours d\'acquisition' ? 'warning' : 'error'
                                  }
                                />
                              </TableCell>
                              <TableCell align="center">
                                <Tooltip title="Modifier">
                                  <IconButton size="small" onClick={() => handleEditGrade(grade)}>
                                    <EditIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title="Supprimer">
                                  <IconButton size="small" onClick={() => deleteGrade(grade._id)} color="error">
                                    <DeleteIcon fontSize="small" />
                                  </IconButton>
                                </Tooltip>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}
                </CardContent>
              </Card>
            )}

            {/* TAB RÉSULTATS */}
            {viewMode === "resultats" && (
              <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                  <Card sx={{ borderRadius: 3, boxShadow: 2, bgcolor: '#e8f5e9' }}>
                    <CardContent>
                      <Box display="flex" alignItems="center" justifyContent="space-between">
                        <Box>
                          <Typography color="success.main" variant="h2" fontWeight="bold">
                            {stats.acquired}
                          </Typography>
                          <Typography variant="h6">Acquis</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {stats.totalGrades > 0 ? `${Math.round((stats.acquired / stats.totalGrades) * 100)}%` : '0%'}
                          </Typography>
                        </Box>
                        <Avatar sx={{ bgcolor: 'success.main', width: 64, height: 64 }}>
                          <CheckCircleIcon sx={{ fontSize: 32 }} />
                        </Avatar>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <Card sx={{ borderRadius: 3, boxShadow: 2, bgcolor: '#fff3e0' }}>
                    <CardContent>
                      <Box display="flex" alignItems="center" justifyContent="space-between">
                        <Box>
                          <Typography color="warning.main" variant="h2" fontWeight="bold">
                            {stats.inProgress}
                          </Typography>
                          <Typography variant="h6">En cours</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {stats.totalGrades > 0 ? `${Math.round((stats.inProgress / stats.totalGrades) * 100)}%` : '0%'}
                          </Typography>
                        </Box>
                        <Avatar sx={{ bgcolor: 'warning.main', width: 64, height: 64 }}>
                          <PendingIcon sx={{ fontSize: 32 }} />
                        </Avatar>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <Card sx={{ borderRadius: 3, boxShadow: 2, bgcolor: '#ffebee' }}>
                    <CardContent>
                      <Box display="flex" alignItems="center" justifyContent="space-between">
                        <Box>
                          <Typography color="error.main" variant="h2" fontWeight="bold">
                            {stats.notAcquired}
                          </Typography>
                          <Typography variant="h6">Non acquis</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {stats.totalGrades > 0 ? `${Math.round((stats.notAcquired / stats.totalGrades) * 100)}%` : '0%'}
                          </Typography>
                        </Box>
                        <Avatar sx={{ bgcolor: 'error.main', width: 64, height: 64 }}>
                          <ErrorIcon sx={{ fontSize: 32 }} />
                        </Avatar>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>

                <Grid item xs={12}>
                  <Card sx={{ borderRadius: 3, boxShadow: 2 }}>
                    <CardContent>
                      <Typography variant="h5" fontWeight="bold" gutterBottom>
                        Résultats par matière
                      </Typography>
                      
                      <Grid container spacing={3}>
                        {['Français', 'Mathématiques', 'Sciences', 'Anglais'].map(subject => {
                          const subjectStats = getSubjectStats(subject);
                          return subjectStats.count > 0 && (
                            <Grid item xs={12} md={6} key={subject}>
                              <Card variant="outlined" sx={{ p: 2 }}>
                                <Typography variant="h6" fontWeight="bold" gutterBottom>
                                  {subject}
                                </Typography>
                                <Typography variant="body2" color="text.secondary" gutterBottom>
                                  {subjectStats.count} évaluation{subjectStats.count > 1 ? 's' : ''}
                                </Typography>
                                
                                <Box sx={{ mt: 2 }}>
                                  <Box display="flex" justifyContent="space-between" mb={0.5}>
                                    <Typography variant="body2">✅ Acquis</Typography>
                                    <Typography variant="body2" fontWeight="bold" color="success.main">
                                      {subjectStats.acquired}
                                    </Typography>
                                  </Box>
                                  <LinearProgress 
                                    variant="determinate" 
                                    value={subjectStats.count > 0 ? (subjectStats.acquired / subjectStats.count) * 100 : 0}
                                    sx={{ height: 8, borderRadius: 4, bgcolor: '#e0e0e0', '& .MuiLinearProgress-bar': { bgcolor: '#2e7d32' } }}
                                  />
                                </Box>
                                
                                <Box sx={{ mt: 1.5 }}>
                                  <Box display="flex" justifyContent="space-between" mb={0.5}>
                                    <Typography variant="body2">⏳ En cours</Typography>
                                    <Typography variant="body2" fontWeight="bold" color="warning.main">
                                      {subjectStats.inProgress}
                                    </Typography>
                                  </Box>
                                  <LinearProgress 
                                    variant="determinate" 
                                    value={subjectStats.count > 0 ? (subjectStats.inProgress / subjectStats.count) * 100 : 0}
                                    sx={{ height: 8, borderRadius: 4, bgcolor: '#e0e0e0', '& .MuiLinearProgress-bar': { bgcolor: '#ed6c02' } }}
                                  />
                                </Box>
                                
                                <Box sx={{ mt: 1.5 }}>
                                  <Box display="flex" justifyContent="space-between" mb={0.5}>
                                    <Typography variant="body2">❌ Non acquis</Typography>
                                    <Typography variant="body2" fontWeight="bold" color="error.main">
                                      {subjectStats.notAcquired}
                                    </Typography>
                                  </Box>
                                  <LinearProgress 
                                    variant="determinate" 
                                    value={subjectStats.count > 0 ? (subjectStats.notAcquired / subjectStats.count) * 100 : 0}
                                    sx={{ height: 8, borderRadius: 4, bgcolor: '#e0e0e0', '& .MuiLinearProgress-bar': { bgcolor: '#d32f2f' } }}
                                  />
                                </Box>
                                
                                <Box display="flex" justifyContent="space-between" mt={2}>
                                  <Typography variant="body2" color="text.secondary">Taux de réussite:</Typography>
                                  <Typography variant="body2" fontWeight="bold" color={subjectStats.successRate >= 70 ? 'success.main' : subjectStats.successRate >= 50 ? 'warning.main' : 'error.main'}>
                                    {subjectStats.successRate}%
                                  </Typography>
                                </Box>
                              </Card>
                            </Grid>
                          );
                        })}
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            )}
          </Box>
        )}

        {/* PAGE 3: VUE ÉLÈVE */}
        {activeTab === "eleve" && selectedStudent && (
          <Box>
            {/* En-tête élève */}
            <Card sx={{ borderRadius: 3, boxShadow: 2, mb: 3 }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                  <Box display="flex" alignItems="center" gap={3}>
                    <Avatar sx={{ bgcolor: '#1976d2', width: 80, height: 80, fontSize: 32 }}>
                      {selectedStudent.fullName?.charAt(0)}
                    </Avatar>
                    <Box>
                      <Typography variant="h3" fontWeight="bold">
                        {selectedStudent.fullName}
                      </Typography>
                      <Box display="flex" gap={2} mt={1} flexWrap="wrap">
                        <Chip label={`${selectedStudent.age} ans`} />
                        <Chip label={selectedClass?.name || 'CP'} color="primary" />
                        <Chip label={`${studentGrades.length} évaluation${studentGrades.length > 1 ? 's' : ''}`} variant="outlined" />
                      </Box>
                    </Box>
                  </Box>
                  <Button 
                    variant="contained" 
                    startIcon={<AddIcon />}
                    onClick={() => handleOpenGradeModal(selectedStudent._id)}
                    sx={{ borderRadius: 2 }}
                  >
                    Nouvelle évaluation
                  </Button>
                </Box>
              </CardContent>
            </Card>

            {/* Statistiques élève */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ borderRadius: 3, bgcolor: '#e8f5e9' }}>
                  <CardContent>
                    <Typography variant="h3" color="success.main" fontWeight="bold">
                      {studentGrades.filter(g => g.level === "Acquis" || g.level === "Très bien acquis").length}
                    </Typography>
                    <Typography>Acquis</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ borderRadius: 3, bgcolor: '#fff3e0' }}>
                  <CardContent>
                    <Typography variant="h3" color="warning.main" fontWeight="bold">
                      {studentGrades.filter(g => g.level === "En cours d'acquisition").length}
                    </Typography>
                    <Typography>En cours</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ borderRadius: 3, bgcolor: '#ffebee' }}>
                  <CardContent>
                    <Typography variant="h3" color="error.main" fontWeight="bold">
                      {studentGrades.filter(g => g.level === "Non acquis").length}
                    </Typography>
                    <Typography>Non acquis</Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <Card sx={{ borderRadius: 3, bgcolor: '#e3f2fd' }}>
                  <CardContent>
                    <Typography variant="h3" color="primary.main" fontWeight="bold">
                      {studentGrades.length > 0 
                        ? (studentGrades.reduce((sum, g) => sum + (g.note || 0), 0) / studentGrades.length).toFixed(1)
                        : '0.0'
                      }/20
                    </Typography>
                    <Typography>Moyenne</Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Historique des évaluations */}
            <Card sx={{ borderRadius: 3, boxShadow: 2 }}>
              <CardContent>
                <Typography variant="h5" fontWeight="bold" gutterBottom>
                  Historique des évaluations
                </Typography>
                
                {studentGrades.length === 0 ? (
                  <Box textAlign="center" py={4}>
                    <AssessmentIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
                    <Typography color="text.secondary" variant="h6">
                      Aucune évaluation
                    </Typography>
                    <Button 
                      variant="contained" 
                      startIcon={<AddIcon />}
                      onClick={() => handleOpenGradeModal(selectedStudent._id)}
                      sx={{ mt: 2 }}
                    >
                      Ajouter une évaluation
                    </Button>
                  </Box>
                ) : (
                  <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                    <Table>
                      <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                        <TableRow>
                          <TableCell>Date</TableCell>
                          <TableCell>Matière</TableCell>
                          <TableCell>Évaluation</TableCell>
                          <TableCell align="center">Note</TableCell>
                          <TableCell align="center">Niveau</TableCell>
                          <TableCell>Commentaire</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {studentGrades.map(grade => (
                          <TableRow key={grade._id} hover>
                            <TableCell>{new Date(grade.date).toLocaleDateString('fr-FR')}</TableCell>
                            <TableCell>{grade.subject}</TableCell>
                            <TableCell>{grade.evaluation}</TableCell>
                            <TableCell align="center">
                              <Chip 
                                label={`${grade.note}/20`}
                                size="small"
                                color={grade.note >= 12 ? 'success' : grade.note >= 10 ? 'warning' : 'error'}
                                sx={{ fontWeight: 'bold' }}
                              />
                            </TableCell>
                            <TableCell align="center">
                              <Chip 
                                label={grade.level}
                                size="small"
                                color={
                                  grade.level === 'Très bien acquis' || grade.level === 'Acquis' ? 'success' :
                                  grade.level === 'En cours d\'acquisition' ? 'warning' : 'error'
                                }
                              />
                            </TableCell>
                            <TableCell>{grade.comment || '—'}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </CardContent>
            </Card>
          </Box>
        )}

        {/* MODAL D'ÉVALUATION */}
        <Dialog 
          open={showGradeModal} 
          onClose={() => setShowGradeModal(false)} 
          maxWidth="md" 
          fullWidth
          PaperProps={{ sx: { borderRadius: 3 } }}
        >
          <DialogTitle sx={{ bgcolor: '#1976d2', color: 'white' }}>
            <Typography variant="h5" fontWeight="bold">
              {editGradeId ? "Modifier l'évaluation" : "Nouvelle évaluation"}
            </Typography>
          </DialogTitle>
          <DialogContent sx={{ pt: 3 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              
              {/* Sélection élève - CORRIGÉ */}
              <FormControl fullWidth required>
                <InputLabel id="student-select-label">Élève *</InputLabel>
                <Select
                  labelId="student-select-label"
                  value={gradeForm.studentId}
                  onChange={(e) => setGradeForm({...gradeForm, studentId: e.target.value})}
                  label="Élève *"
                  disabled={editGradeId}
                >
                  <MenuItem value="" disabled>
                    {students.length === 0 ? "Aucun élève dans cette classe" : "-- Sélectionner un élève --"}
                  </MenuItem>
                  {students.map(s => (
                    <MenuItem key={s._id} value={s._id}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Avatar sx={{ width: 24, height: 24, bgcolor: '#1976d2' }}>
                          {s.fullName?.charAt(0)}
                        </Avatar>
                        <Typography>{s.fullName}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          ({s.age} ans)
                        </Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
                {students.length === 0 && (
                  <FormHelperText error>
                    ⚠️ Aucun élève trouvé dans cette classe
                  </FormHelperText>
                )}
              </FormControl>

              <Grid container spacing={2}>
                {/* Matière */}
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth required>
                    <InputLabel>Matière</InputLabel>
                    <Select
                      value={gradeForm.subject}
                      onChange={(e) => setGradeForm({...gradeForm, subject: e.target.value})}
                      label="Matière"
                    >
                      <MenuItem value="Français">Français</MenuItem>
                      <MenuItem value="Mathématiques">Mathématiques</MenuItem>
                      <MenuItem value="Sciences">Sciences</MenuItem>
                      <MenuItem value="Anglais">Anglais</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                {/* Domaine */}
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Domaine</InputLabel>
                    <Select
                      value={gradeForm.domain}
                      onChange={(e) => setGradeForm({...gradeForm, domain: e.target.value})}
                      label="Domaine"
                    >
                      <MenuItem value="Lecture">Lecture</MenuItem>
                      <MenuItem value="Écriture">Écriture</MenuItem>
                      <MenuItem value="Numération">Numération</MenuItem>
                      <MenuItem value="Calcul">Calcul</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              {/* Évaluation */}
              <TextField
                fullWidth
                label="Évaluation *"
                placeholder="Ex: Lire des syllabes simples"
                value={gradeForm.evaluation}
                onChange={(e) => setGradeForm({...gradeForm, evaluation: e.target.value})}
                required
              />

              <Grid container spacing={2}>
                {/* Note */}
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth required>
                    <InputLabel>Note /20</InputLabel>
                    <Select
                      value={gradeForm.note}
                      onChange={(e) => setGradeForm({...gradeForm, note: e.target.value})}
                      label="Note /20"
                    >
                      {Array.from({length: 21}, (_, i) => i).map(num => (
                        <MenuItem key={num} value={num}>{num}/20</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                {/* Type */}
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth>
                    <InputLabel>Type</InputLabel>
                    <Select
                      value={gradeForm.type}
                      onChange={(e) => setGradeForm({...gradeForm, type: e.target.value})}
                      label="Type"
                    >
                      <MenuItem value="Contrôle">Contrôle</MenuItem>
                      <MenuItem value="Devoir">Devoir</MenuItem>
                      <MenuItem value="Oral">Oral</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              {/* Commentaire */}
              <TextField
                fullWidth
                label="Commentaire"
                multiline
                rows={2}
                value={gradeForm.comment}
                onChange={(e) => setGradeForm({...gradeForm, comment: e.target.value})}
              />

              {/* Date */}
              <TextField
                fullWidth
                label="Date"
                type="date"
                value={gradeForm.date}
                onChange={(e) => setGradeForm({...gradeForm, date: e.target.value})}
                InputLabelProps={{ shrink: true }}
              />

              {/* Aperçu du niveau */}
              <Box sx={{ bgcolor: '#f5f5f5', p: 2, borderRadius: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Niveau d'acquisition automatique :
                </Typography>
                <Box display="flex" gap={1} flexWrap="wrap">
                  <Chip 
                    label="Non acquis" 
                    color={gradeForm.note < 8 ? 'error' : 'default'}
                    variant={gradeForm.note < 8 ? 'filled' : 'outlined'}
                  />
                  <Chip 
                    label="En cours" 
                    color={gradeForm.note >= 8 && gradeForm.note < 12 ? 'warning' : 'default'}
                    variant={gradeForm.note >= 8 && gradeForm.note < 12 ? 'filled' : 'outlined'}
                  />
                  <Chip 
                    label="Acquis" 
                    color={gradeForm.note >= 12 && gradeForm.note < 16 ? 'success' : 'default'}
                    variant={gradeForm.note >= 12 && gradeForm.note < 16 ? 'filled' : 'outlined'}
                  />
                  <Chip 
                    label="Très bien acquis" 
                    color={gradeForm.note >= 16 ? 'success' : 'default'}
                    variant={gradeForm.note >= 16 ? 'filled' : 'outlined'}
                  />
                </Box>
              </Box>
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setShowGradeModal(false)} variant="outlined">
              Annuler
            </Button>
            <Button 
              variant="contained" 
              onClick={saveGrade}
              disabled={!gradeForm.studentId || !gradeForm.evaluation}
            >
              {editGradeId ? "Modifier" : "Enregistrer"}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
}