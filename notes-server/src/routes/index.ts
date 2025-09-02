
import { Router } from 'express';
import authRoutes from './auth.route';
import noteRoutes from './note.route';

const router = Router();

router.use('/auth', authRoutes);
router.use('/notes', noteRoutes);

export default router;
