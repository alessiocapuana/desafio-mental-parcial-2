import { Router } from 'express';
import * as gameController from '../controllers/game.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/ranking', authenticateToken, gameController.getRanking);
router.get('/history', authenticateToken, gameController.getHistory);
router.get('/stats', authenticateToken, gameController.getStats);
router.post('/', authenticateToken, gameController.saveGame);

export default router;