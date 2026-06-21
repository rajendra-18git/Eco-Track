import express from 'express';
import { getRouteSuggestions } from '../controllers/mapsController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// Protected routing proxy to compute distance emissions
router.post('/route', verifyToken, getRouteSuggestions);

export default router;
