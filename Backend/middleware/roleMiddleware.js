// middleware/roleMiddleware.js
module.exports = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        message: "Utilisateur non authentifié" 
      });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: "Accès refusé",
        requiredRole: roles,
        userRole: req.user.role
      });
    }
    
    next();
  };
};