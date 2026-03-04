// Backend/routes/classRoutes.js
const express = require('express');
const router = express.Router();
const { 
  createClass, 
  getAllClasses, 
  getClassById 
} = require('../controllers/classController');
const authMiddleware = require('../middleware/authMiddleware');
const isAdmin = require('../middleware/isAdmin');

// Admin only
router.post('/', authMiddleware, isAdmin, createClass);
router.get('/', authMiddleware, isAdmin, getAllClasses);
router.get('/:id', authMiddleware, isAdmin, getClassById);

module.exports = router;