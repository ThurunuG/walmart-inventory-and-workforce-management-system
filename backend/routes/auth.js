import express from 'express';
import { login } from '../controllers/authController.js';

// Create a router instance
const router = express.Router();

// Login route
router.post('/login', login);

export default router;
