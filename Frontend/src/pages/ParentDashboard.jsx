// src/pages/ParentDashboard.jsx - VERSION COMPLÈTE FONCTIONNELLE
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import api from "../services/api";
import {
  Box,
  Grid,
  Typography,
  Card,
  CardContent,
  Button,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
  Chip,
  LinearProgress,
  IconButton,
  Snackbar,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Tabs,
  Tab,
  useTheme,
  useMediaQuery,
  CircularProgress,
  Badge,
  Drawer,
  ListItemIcon,
  Container
} from "@mui/material";

// Icônes
import {
  Person as PersonIcon,
  People as PeopleIcon,
  School as SchoolIcon,
  Dashboard as DashboardIcon,
  Download as DownloadIcon,
  Print as PrintIcon,
  Email as EmailIcon,
  CalendarToday as CalendarIcon,
  EmojiEvents as AwardIcon,
  TrendingUp as TrendingUpIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
  Error as ErrorIcon,
  Assessment as AssessmentIcon,
  Notifications as NotificationsIcon,
  Message as MessageIcon,
  Settings as SettingsIcon,
  Menu as MenuIcon,
  ChevronRight as ChevronRightIcon,
  Home as HomeIcon,
  Class as ClassIcon,
  ArrowBack as ArrowBackIcon,
  Book as BookIcon,
  Star as StarIcon,
  Timeline as TimelineIcon,
  BarChart as BarChartIcon,
  PieChart as PieChartIcon
} from "@mui/icons-material";

const FRENCH_CLASSES = [
  { id: "PS", name: "Petite Section (PS)", level: "Maternelle", color: "#FFB6C1" },
  { id: "MS", name: "Moyenne Section (MS)", level: "Maternelle", color: "#FFD700" },
  { id: "GS", name: "Grande Section (GS)", level: "Maternelle", color: "#98FB98" },
  { id: "CP", name: "Cours Préparatoire (CP)", level: "Élémentaire", color: "#87CEEB" },
  { id: "CE1", name: "Cours Élémentaire 1 (CE1)", level: "Élémentaire", color: "#9370DB" },
  { id: "CE2", name: "Cours Élémentaire 2 (CE2)", level: "Élémentaire", color: "#FFA07A" },
  { id: "CM1", name: "Cours Moyen 1 (CM1)", level: "Élémentaire", color: "#20B2AA" },
  { id: "CM2", name: "Cours Moyen 2 (CM2)", level: "Élémentaire", color: "#778899" }
];

export default function ParentDashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);
  
  const [children, setChildren] = useState([]);
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  const [selectedChild, setSelectedChild] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [viewMode, setViewMode] = useState("overview");

  // Vérification d'authentification
  useEffect(() => {
    console.log("ParentDashboard - User actuel:", user);
    
    if (!user) {
      console.log("Pas d'utilisateur, redirection vers login");
      navigate("/login");
      return;
    }
    
    if (user.role !== "parent") {
      console.log(`Mauvais rôle: ${user.role}, redirection`);
      navigate("/");
      return;
    }
    
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");
      
      console.log("Début du chargement des données...");
      
      // 1. Essayer de récupérer les enfants
      try {
        // Essai 1: Route spécifique parent
        const childrenRes = await api.get("/parent/children");
        console.log("Enfants via /parent/children:", childrenRes.data);
        setChildren(childrenRes.data);
      } catch (error1) {
        console.log("Route /parent/children échouée:", error1.message);
        
        // Essai 2: Tous les étudiants
        try {
          const childrenRes = await api.get("/students");
          console.log("Tous les étudiants:", childrenRes.data);
          
          // Filtrer pour ne garder que les enfants de ce parent
          const parentChildren = childrenRes.data.filter(student => 
            student.parent && 
            (student.parent._id === user._id || 
             student.parent === user._id ||
             (student.parent && student.parent._id && student.parent._id.toString() === user._id.toString()))
          );
          
          console.log("Enfants filtrés:", parentChildren);
          setChildren(parentChildren);
        } catch (error2) {
          console.log("Route /students échouée:", error2.message);
          setChildren([]);
        }
      }
      
      // 2. Si des enfants existent, sélectionner le premier et charger ses notes
      if (children.length > 0 && !selectedChild) {
        setSelectedChild(children[0]);
        await loadChildGrades(children[0]);
      } else if (selectedChild) {
        await loadChildGrades(selectedChild);
      }
      
    } catch (error) {
      console.error("Erreur fetchData:", error);
      setError("Impossible de charger les données: " + (error.message || "Erreur serveur"));
    } finally {
      setLoading(false);
    }
  };

  const loadChildGrades = async (child) => {
    try {
      console.log("Chargement des notes pour:", child._id);
      const gradesRes = await api.get(`/grades/student/${child._id}`);
      console.log("Notes reçues:", gradesRes.data);
      setGrades(gradesRes.data);
    } catch (error) {
      console.error("Erreur chargement notes:", error);
      setGrades([]);
    }
  };

  const handleSelectChild = async (child) => {
    setSelectedChild(child);
    await loadChildGrades(child);
    setActiveTab("child");
  };

  const handleBackToDashboard = () => {
    setSelectedChild(null);
    setActiveTab("dashboard");
  };

  // Calcul des statistiques
  const stats = {
    totalChildren: children.length,
    totalGrades: grades.length,
    acquired: grades.filter(g => g.level === "Acquis" || g.level === "Très bien acquis").length,
    inProgress: grades.filter(g => g.level === "En cours d'acquisition").length,
    notAcquired: grades.filter(g => g.level === "Non acquis").length,
    averageGrade: grades.length > 0 
      ? (grades.reduce((sum, g) => sum + (g.value || 0), 0) / grades.length).toFixed(1)
      : "0.0",
    progress: grades.length > 0 
      ? Math.round((grades.filter(g => g.level === "Acquis" || g.level === "Très bien acquis").length / grades.length) * 100)
      : 0
  };

  // Rendu Sidebar
  const renderSidebar = () => (
    <Box sx={{ 
      width: 280, 
      bgcolor: 'background.paper',
      borderRight: '1px solid',
      borderColor: 'divider',
      height: '100vh',
      position: 'fixed',
      overflowY: 'auto'
    }}>
      <Box sx={{ p: 3 }}>
        <Box display="flex" alignItems="center" mb={4}>
          <Avatar sx={{ bgcolor: 'primary.main', mr: 2, width: 40, height: 40 }}>
            {user?.name?.charAt(0) || <PersonIcon />}
          </Avatar>
          <Box>
            <Typography variant="subtitle1" fontWeight="medium">
              {user?.name || "Parent"}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Espace Parent
            </Typography>
          </Box>
        </Box>

        <List>
          <ListItem 
            button 
            selected={activeTab === "dashboard"}
            onClick={() => {
              handleBackToDashboard();
              if (isMobile) setDrawerOpen(false);
            }}
          >
            <ListItemIcon>
              <DashboardIcon />
            </ListItemIcon>
            <ListItemText primary="Tableau de bord" />
          </ListItem>
          
          {selectedChild && (
            <ListItem 
              button 
              selected={activeTab === "child"}
              onClick={() => {
                setActiveTab("child");
                if (isMobile) setDrawerOpen(false);
              }}
            >
              <ListItemIcon>
                <SchoolIcon />
              </ListItemIcon>
              <ListItemText primary={selectedChild.fullName} />
            </ListItem>
          )}
        </List>
        
        <Divider sx={{ my: 2 }} />
        
        <Typography variant="caption" color="text.secondary" sx={{ px: 2, mb: 1, display: 'block' }}>
          Mes enfants
        </Typography>
        
        <List dense>
          {children.map(child => (
            <ListItem 
              key={child._id}
              button
              selected={selectedChild?._id === child._id}
              onClick={() => {
                handleSelectChild(child);
                if (isMobile) setDrawerOpen(false);
              }}
            >
              <ListItemAvatar>
                <Avatar sx={{ 
                  bgcolor: FRENCH_CLASSES.find(c => c.id === child.classroom)?.color || 'primary.main',
                  width: 32,
                  height: 32
                }}>
                  {child.fullName?.charAt(0) || "E"}
                </Avatar>
              </ListItemAvatar>
              <ListItemText 
                primary={
                  <Typography variant="body2">
                    {child.fullName || "Enfant"}
                  </Typography>
                }
                secondary={
                  <Typography variant="caption" color="text.secondary">
                    {FRENCH_CLASSES.find(c => c.id === child.classroom)?.name || child.classroom || "Classe"}
                  </Typography>
                }
              />
            </ListItem>
          ))}
        </List>
        
        <Divider sx={{ my: 2 }} />
        
        <Box sx={{ p: 2 }}>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<MessageIcon />}
            sx={{ mb: 2 }}
            onClick={() => window.location.href = "/contact"}
          >
            Contacter l'école
          </Button>
          <Button
            fullWidth
            variant="outlined"
            startIcon={<NotificationsIcon />}
            onClick={() => window.location.href = "/actualites"}
          >
            Actualités
          </Button>
        </Box>
      </Box>
    </Box>
  );

  if (loading) {
    return (
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        flexDirection: 'column'
      }}>
        <CircularProgress size={60} />
        <Typography sx={{ mt: 3, color: 'primary.main' }}>
          Chargement de votre espace parent...
        </Typography>
      </Box>
    );
  }

  if (error && children.length === 0) {
    return (
      <Container sx={{ py: 4 }}>
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
        <Button variant="contained" onClick={fetchData}>
          Réessayer
        </Button>
      </Container>
    );
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'grey.50', pt: '70px' }}>
      {!isMobile && renderSidebar()}
      
      <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 3 }, ml: !isMobile ? '280px' : 0 }}>
        {/* Header Mobile */}
        {isMobile && (
          <Box sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
            <IconButton onClick={() => setDrawerOpen(true)}>
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" fontWeight="bold">
              {activeTab === "dashboard" ? "Espace Parent" : selectedChild?.fullName}
            </Typography>
          </Box>
        )}

        {/* Header Desktop */}
        {!isMobile && (
          <Box sx={{ mb: 4 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Box>
                <Typography variant="h4" fontWeight="bold" gutterBottom>
                  {activeTab === "dashboard" ? "Tableau de Bord Parent" : selectedChild?.fullName}
                </Typography>
                <Typography color="text.secondary">
                  {activeTab === "dashboard" 
                    ? `Bienvenue ${user?.name || ""}, suivez la scolarité de vos enfants`
                    : "Suivi des progrès"}
                </Typography>
              </Box>
              
              <Box display="flex" alignItems="center" gap={2}>
                <IconButton>
                  <Badge badgeContent={3} color="error">
                    <NotificationsIcon />
                  </Badge>
                </IconButton>
                <Button
                  variant="outlined"
                  onClick={logout}
                >
                  Déconnexion
                </Button>
              </Box>
            </Box>

            {/* Breadcrumb */}
            <Box sx={{ display: 'flex', alignItems: 'center', color: 'text.secondary' }}>
              <Button 
                startIcon={<HomeIcon />}
                onClick={handleBackToDashboard}
                color="inherit"
              >
                Tableau de bord
              </Button>
              
              {selectedChild && (
                <>
                  <ChevronRightIcon fontSize="small" />
                  <Typography color="primary" display="flex" alignItems="center">
                    <SchoolIcon sx={{ mr: 0.5, fontSize: 20 }} />
                    {selectedChild.fullName}
                  </Typography>
                </>
              )}
            </Box>
          </Box>
        )}

        {/* Messages */}
        {error && (
          <Alert severity="warning" onClose={() => setError("")} sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {/* DASHBOARD PRINCIPAL */}
        {activeTab === "dashboard" && (
          <Box>
            {/* Bienvenue */}
            <Card sx={{ mb: 3, bgcolor: 'primary.main', color: 'white' }}>
              <CardContent>
                <Grid container alignItems="center" spacing={2}>
                  <Grid item xs={12} md={8}>
                    <Typography variant="h5" gutterBottom>
                      Bienvenue dans votre espace parent
                    </Typography>
                    <Typography variant="body1" sx={{ opacity: 0.9 }}>
                      Suivez en temps réel la scolarité de vos {children.length > 1 ? 'enfants' : 'enfant'}, 
                      consultez leurs résultats et restez informés des actualités de l'école.
                    </Typography>
                  </Grid>
                  <Grid item xs={12} md={4} sx={{ textAlign: { md: 'right' } }}>
                    <PeopleIcon sx={{ fontSize: 80, opacity: 0.2 }} />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* Statistiques globales */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} sm={6} md={3}>
                <Card>
                  <CardContent>
                    <Box display="flex" alignItems="center" justifyContent="space-between">
                      <Box>
                        <Typography color="text.secondary" variant="body2">
                          Enfants
                        </Typography>
                        <Typography variant="h4" fontWeight="bold">
                          {children.length}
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
                          Évaluations totales
                        </Typography>
                        <Typography variant="h4" fontWeight="bold">
                          {stats.totalGrades}
                        </Typography>
                      </Box>
                      <Avatar sx={{ bgcolor: 'success.light' }}>
                        <AssessmentIcon />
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
                          Taux de réussite
                        </Typography>
                        <Typography variant="h4" fontWeight="bold">
                          {stats.progress}%
                        </Typography>
                      </Box>
                      <Avatar sx={{ bgcolor: 'warning.light' }}>
                        <TrendingUpIcon />
                      </Avatar>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              
            </Grid>

            {/* Mes enfants */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                  <Typography variant="h6">
                    Mes enfants ({children.length})
                  </Typography>
                  <Button
                    variant="outlined"
                    startIcon={<MessageIcon />}
                  >
                    Contacter un enseignant
                  </Button>
                </Box>
                
                {children.length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <PeopleIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                    <Typography color="text.secondary" gutterBottom>
                      Aucun enfant inscrit
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Contactez l'administration pour inscrire vos enfants
                    </Typography>
                  </Box>
                ) : (
                  <Grid container spacing={2}>
                    {children.map(child => {
                      // Calculer la progression pour cet enfant
                      const childGrades = grades.filter(g => g.student === child._id);
                      const childProgress = childGrades.length > 0 
                        ? Math.round((childGrades.filter(g => g.level === "Acquis" || g.level === "Très bien acquis").length / childGrades.length) * 100)
                        : 0;
                      
                      return (
                        <Grid item xs={12} sm={6} md={4} key={child._id}>
                          <Card 
                            sx={{ 
                              cursor: 'pointer',
                              '&:hover': { 
                                transform: 'translateY(-4px)',
                                transition: 'transform 0.2s',
                                boxShadow: 3
                              }
                            }}
                            onClick={() => handleSelectChild(child)}
                          >
                            <CardContent>
                              <Box display="flex" alignItems="center" gap={2} mb={2}>
                                <Avatar sx={{ 
                                  bgcolor: FRENCH_CLASSES.find(c => c.id === child.classroom)?.color || 'primary.main',
                                  width: 56,
                                  height: 56
                                }}>
                                  {child.fullName?.charAt(0) || "E"}
                                </Avatar>
                                <Box>
                                  <Typography variant="h6" fontWeight="bold">
                                    {child.fullName || "Enfant"}
                                  </Typography>
                                  <Typography color="text.secondary" variant="body2">
                                    {FRENCH_CLASSES.find(c => c.id === child.classroom)?.name || child.classroom} • {child.age || "?"} ans
                                  </Typography>
                                </Box>
                              </Box>
                              
                              <Divider sx={{ my: 2 }} />
                              
                              <Box>
                                <Box display="flex" justifyContent="space-between" mb={1}>
                                  <Typography variant="body2" color="text.secondary">
                                    Progression:
                                  </Typography>
                                  <Typography fontWeight="medium">
                                    {childProgress}%
                                  </Typography>
                                </Box>
                                
                                <LinearProgress 
                                  variant="determinate" 
                                  value={childProgress}
                                  sx={{ mb: 2 }}
                                />
                                
                                <Box display="flex" justifyContent="space-between">
                                  <Typography variant="body2" color="text.secondary">
                                    Évaluations:
                                  </Typography>
                                  <Typography fontWeight="medium">
                                    {childGrades.length}
                                  </Typography>
                                </Box>
                              </Box>
                              
                              <Button
                                fullWidth
                                endIcon={<ChevronRightIcon />}
                                sx={{ mt: 2 }}
                              >
                                Voir le détail
                              </Button>
                            </CardContent>
                          </Card>
                        </Grid>
                      );
                    })}
                  </Grid>
                )}
              </CardContent>
            </Card>

            
          </Box>
        )}

        {/* VUE ENFANT DÉTAILLÉE */}
        {activeTab === "child" && selectedChild && (
          <Box>
            {/* Header enfant */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={4}>
                  <Box display="flex" alignItems="center" gap={3}>
                    <Avatar sx={{ 
                      width: 64, 
                      height: 64, 
                      bgcolor: FRENCH_CLASSES.find(c => c.id === selectedChild.classroom)?.color || 'primary.main',
                      fontSize: 24 
                    }}>
                      {selectedChild.fullName?.charAt(0) || "E"}
                    </Avatar>
                    <Box>
                      <Typography variant="h5" fontWeight="bold" gutterBottom>
                        {selectedChild.fullName}
                      </Typography>
                      <Box display="flex" alignItems="center" gap={2} color="text.secondary" flexWrap="wrap">
                        <Typography>{selectedChild.age || "?"} ans</Typography>
                        <Typography>•</Typography>
                        <Typography>{FRENCH_CLASSES.find(c => c.id === selectedChild.classroom)?.name || selectedChild.classroom}</Typography>
                        <Typography>•</Typography>
                        <Typography>{grades.length} évaluation{grades.length > 1 ? 's' : ''}</Typography>
                      </Box>
                    </Box>
                  </Box>
                  
                  <Box display="flex" gap={2} flexWrap="wrap">
                    <Button 
                      variant="outlined"
                      startIcon={<PrintIcon />}
                      size="small"
                    >
                      PDF
                    </Button>
                    <Button 
                      variant="contained"
                      startIcon={<DownloadIcon />}
                      size="small"
                    >
                      Exporter
                    </Button>
                  </Box>
                </Box>

                {/* Statistiques enfant */}
                <Grid container spacing={2} sx={{ mb: 4 }}>
                  <Grid item xs={6} sm={3}>
                    <Card>
                      <CardContent sx={{ textAlign: 'center' }}>
                        <Typography color="success.main" variant="h4" fontWeight="bold">
                          {stats.acquired}
                        </Typography>
                        <Typography color="text.secondary" variant="body2">
                          Acquis
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  
                  <Grid item xs={6} sm={3}>
                    <Card>
                      <CardContent sx={{ textAlign: 'center' }}>
                        <Typography color="warning.main" variant="h4" fontWeight="bold">
                          {stats.inProgress}
                        </Typography>
                        <Typography color="text.secondary" variant="body2">
                          En cours
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  
                  <Grid item xs={6} sm={3}>
                    <Card>
                      <CardContent sx={{ textAlign: 'center' }}>
                        <Typography color="error.main" variant="h4" fontWeight="bold">
                          {stats.notAcquired}
                        </Typography>
                        <Typography color="text.secondary" variant="body2">
                          Non acquis
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                  
                  <Grid item xs={6} sm={3}>
                    <Card>
                      <CardContent sx={{ textAlign: 'center' }}>
                        <Typography variant="h4" fontWeight="bold">
                          {stats.averageGrade}/20
                        </Typography>
                        <Typography color="text.secondary" variant="body2">
                          Moyenne
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>

                {/* Navigation */}
                <Tabs 
                  value={viewMode}
                  onChange={(e, newValue) => setViewMode(newValue)}
                  sx={{ mb: 3 }}
                >
                  <Tab value="overview" label="Vue d'ensemble" />
                  <Tab value="grades" label="Toutes les notes" />
                  <Tab value="progress" label="Progression" />
                </Tabs>

                {/* Vue d'ensemble */}
                {viewMode === "overview" && (
                  <Grid container spacing={3}>
                    <Grid item xs={12} lg={8}>
                      <Card>
                        <CardContent>
                          <Typography variant="h6" gutterBottom>
                            Dernières évaluations
                          </Typography>
                          
                          {grades.length === 0 ? (
                            <Box sx={{ textAlign: 'center', py: 4 }}>
                              <AssessmentIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                              <Typography color="text.secondary">
                                Aucune évaluation pour le moment
                              </Typography>
                            </Box>
                          ) : (
                            <TableContainer component={Paper} variant="outlined">
                              <Table size="small">
                                <TableHead>
                                  <TableRow>
                                    <TableCell>Date</TableCell>
                                    <TableCell>Matière</TableCell>
                                    <TableCell align="center">Note</TableCell>
                                    <TableCell align="center">Niveau</TableCell>
                                    <TableCell>Commentaire</TableCell>
                                  </TableRow>
                                </TableHead>
                                <TableBody>
                                  {grades.slice(0, 5).map(grade => (
                                    <TableRow key={grade._id} hover>
                                      <TableCell>
                                        <Typography variant="body2">
                                          {new Date(grade.date).toLocaleDateString('fr-FR')}
                                        </Typography>
                                      </TableCell>
                                      <TableCell>
                                        <Typography variant="body2" fontWeight="medium">
                                          {grade.subject || grade.domain || "—"}
                                        </Typography>
                                      </TableCell>
                                      <TableCell align="center">
                                        <Chip
                                          label={`${grade.value || 0}/20`}
                                          size="small"
                                          color={
                                            grade.value >= 15 ? 'success' :
                                            grade.value >= 10 ? 'warning' : 'error'
                                          }
                                        />
                                      </TableCell>
                                      <TableCell align="center">
                                        <Chip
                                          label={grade.level || "—"}
                                          size="small"
                                          color={
                                            grade.level === "Acquis" || grade.level === "Très bien acquis" ? 'success' :
                                            grade.level === "En cours d'acquisition" ? 'warning' : 'error'
                                          }
                                        />
                                      </TableCell>
                                      <TableCell>
                                        <Typography variant="body2" color="text.secondary">
                                          {grade.comment || "—"}
                                        </Typography>
                                      </TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                            </TableContainer>
                          )}
                        </CardContent>
                      </Card>
                    </Grid>
                    
                    <Grid item xs={12} lg={4}>
                      <Card>
                        <CardContent>
                          <Typography variant="h6" gutterBottom>
                            Répartition par niveau
                          </Typography>
                          
                          <Box sx={{ mt: 3 }}>
                            <Box sx={{ mb: 3 }}>
                              <Box display="flex" justifyContent="space-between" mb={0.5}>
                                <Typography variant="body2">Acquis</Typography>
                                <Typography variant="body2" fontWeight="medium">
                                  {stats.acquired}
                                </Typography>
                              </Box>
                              <LinearProgress 
                                variant="determinate" 
                                value={grades.length > 0 ? (stats.acquired / grades.length) * 100 : 0}
                                color="success"
                                sx={{ height: 8, borderRadius: 4 }}
                              />
                            </Box>
                            
                            <Box sx={{ mb: 3 }}>
                              <Box display="flex" justifyContent="space-between" mb={0.5}>
                                <Typography variant="body2">En cours</Typography>
                                <Typography variant="body2" fontWeight="medium">
                                  {stats.inProgress}
                                </Typography>
                              </Box>
                              <LinearProgress 
                                variant="determinate" 
                                value={grades.length > 0 ? (stats.inProgress / grades.length) * 100 : 0}
                                color="warning"
                                sx={{ height: 8, borderRadius: 4 }}
                              />
                            </Box>
                            
                            <Box>
                              <Box display="flex" justifyContent="space-between" mb={0.5}>
                                <Typography variant="body2">Non acquis</Typography>
                                <Typography variant="body2" fontWeight="medium">
                                  {stats.notAcquired}
                                </Typography>
                              </Box>
                              <LinearProgress 
                                variant="determinate" 
                                value={grades.length > 0 ? (stats.notAcquired / grades.length) * 100 : 0}
                                color="error"
                                sx={{ height: 8, borderRadius: 4 }}
                              />
                            </Box>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  </Grid>
                )}

                {/* Toutes les notes */}
                {viewMode === "grades" && (
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom sx={{ mb: 3 }}>
                        Toutes les évaluations
                      </Typography>
                      
                      {grades.length === 0 ? (
                        <Box sx={{ textAlign: 'center', py: 4 }}>
                          <AssessmentIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                          <Typography color="text.secondary">
                            Aucune évaluation pour le moment
                          </Typography>
                        </Box>
                      ) : (
                        <TableContainer component={Paper} variant="outlined">
                          <Table>
                            <TableHead>
                              <TableRow>
                                <TableCell>Date</TableCell>
                                <TableCell>Matière</TableCell>
                                <TableCell>Compétence</TableCell>
                                <TableCell>Évaluation</TableCell>
                                <TableCell align="center">Note</TableCell>
                                <TableCell align="center">Niveau</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {grades.map(grade => (
                                <TableRow key={grade._id} hover>
                                  <TableCell>
                                    <Typography variant="body2">
                                      {new Date(grade.date).toLocaleDateString('fr-FR')}
                                    </Typography>
                                  </TableCell>
                                  <TableCell>
                                    <Typography variant="body2" fontWeight="medium">
                                      {grade.subject || grade.domain || "—"}
                                    </Typography>
                                  </TableCell>
                                  <TableCell>{grade.competence || "—"}</TableCell>
                                  <TableCell>{grade.evaluationTitle || grade.evaluation || "—"}</TableCell>
                                  <TableCell align="center">
                                    <Typography fontWeight="bold" color={
                                      grade.value >= 15 ? "success.main" :
                                      grade.value >= 10 ? "warning.main" : "error.main"
                                    }>
                                      {grade.value}/20
                                    </Typography>
                                  </TableCell>
                                  <TableCell align="center">
                                    <Chip
                                      label={grade.level || "—"}
                                      size="small"
                                      color={
                                        grade.level === "Acquis" || grade.level === "Très bien acquis" ? 'success' :
                                        grade.level === "En cours d'acquisition" ? 'warning' : 'error'
                                      }
                                    />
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

                
              </CardContent>
            </Card>
          </Box>
        )}
      </Box>

      {/* Drawer mobile */}
      {isMobile && (
        <Drawer
          anchor="left"
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
        >
          {renderSidebar()}
        </Drawer>
      )}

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