import express from 'express';
import { getSustainabilityAdvice } from '../controllers/aiController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// Protected route for AI sustainability advisor
router.post('/advice', verifyToken, getSustainabilityAdvice);

export default router;
