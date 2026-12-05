import { Router } from 'express';
import * as gameController from '../controllers/game.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import { validateBody } from '../middlewares/validate.middleware.js';
import { saveGameSchema } from '../dtos/game.dto.js';

const router = Router();

router.get('/ranking', authenticateToken, gameController.getRanking);
router.get('/history', authenticateToken, gameController.getHistory);
router.get('/stats', authenticateToken, gameController.getStats);
router.post('/', authenticateToken, validateBody(saveGameSchema), gameController.saveGame);

export default router;