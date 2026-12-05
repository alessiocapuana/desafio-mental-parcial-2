import { Router } from 'express';
import * as questionController from '../controllers/question.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import { authorizeRoles } from '../middlewares/role.middleware.js';
import { validateBody } from '../middlewares/validate.middleware.js';
import { checkResourceExists } from '../middlewares/exists.middleware.js';
import { questionSchema } from '../dtos/question.dto.js';
import { checkAnswerSchema } from '../dtos/game.dto.js';

const router = Router();

router.get('/categories', authenticateToken, questionController.getCategories);
router.get('/', authenticateToken, questionController.getQuestions);

router.post(
  '/:id/check',
  authenticateToken,
  checkResourceExists('question'),
  validateBody(checkAnswerSchema),
  questionController.checkQuestionAnswer
);

// Gestión del banco de preguntas (exclusivo rol ADMIN)
router.get(
  '/:id',
  authenticateToken,
  authorizeRoles('ADMIN'),
  checkResourceExists('question'),
  questionController.getQuestion
);

router.post(
  '/',
  authenticateToken,
  authorizeRoles('ADMIN'),
  validateBody(questionSchema),
  questionController.createQuestion
);

router.put(
  '/:id',
  authenticateToken,
  authorizeRoles('ADMIN'),
  checkResourceExists('question'),
  validateBody(questionSchema),
  questionController.updateQuestion
);

router.delete(
  '/:id',
  authenticateToken,
  authorizeRoles('ADMIN'),
  checkResourceExists('question'),
  questionController.deleteQuestion
);

export default router;