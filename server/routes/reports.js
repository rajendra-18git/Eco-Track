import express from 'express';
import { exportPDFReport, exportCSVReport } from '../controllers/reportsController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// Protected download routes
router.post('/pdf', verifyToken, exportPDFReport);
router.post('/csv', verifyToken, exportCSVReport);

export default router;
