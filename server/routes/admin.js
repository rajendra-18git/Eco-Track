import express from 'express';
import { getUsersList, getSystemAnalytics, getAdminSettings, updateAdminSettings } from '../controllers/adminController.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Administrative routes protected by authentication and admin permissions check
router.get('/users', verifyToken, requireAdmin, getUsersList);
router.get('/analytics', verifyToken, requireAdmin, getSystemAnalytics);
router.get('/settings', verifyToken, requireAdmin, getAdminSettings);
router.post('/settings', verifyToken, requireAdmin, updateAdminSettings);

export default router;
