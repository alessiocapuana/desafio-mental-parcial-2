import * as questionService from '../services/question.service.js';

export const getQuestions = async (req, res, next) => {
  try {
    const { category } = req.query;
    const questions = await questionService.getAllQuestions(category, {
      includeAnswers: req.user.role === 'ADMIN',
    });
    res.status(200).json({
      success: true,
      data: questions,
    });
  } catch (error) {
    next(error);
  }
};

export const getCategories = async (req, res, next) => {
  try {
    const categories = await questionService.getCategoriesSummary();
    res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

export const getQuestion = async (req, res, next) => {
  try {
    const question = await questionService.getQuestionById(Number(req.params.id));
    res.status(200).json({
      success: true,
      data: question,
    });
  } catch (error) {
    next(error);
  }
};

export const checkQuestionAnswer = async (req, res, next) => {
  try {
    const { respuestaSeleccionada } = req.body;
    const result = await questionService.checkAnswer(
      Number(req.params.id),
      respuestaSeleccionada
    );
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const createQuestion = async (req, res, next) => {
  try {
    const question = await questionService.createQuestion(req.body);
    res.status(201).json({
      success: true,
      message: 'Pregunta creada correctamente.',
      data: question,
    });
  } catch (error) {
    next(error);
  }
};

export const updateQuestion = async (req, res, next) => {
  try {
    const question = await questionService.updateQuestion(Number(req.params.id), req.body);
    res.status(200).json({
      success: true,
      message: 'Pregunta actualizada correctamente.',
      data: question,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteQuestion = async (req, res, next) => {
  try {
    const result = await questionService.deleteQuestion(Number(req.params.id));
    res.status(200).json({
      success: true,
      message: result.message,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};