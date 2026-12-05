import * as gameService from '../services/game.service.js';

export const saveGame = async (req, res, next) => {
  try {
    const game = await gameService.saveGame(req.user.id, req.body);
    res.status(201).json({
      success: true,
      message: 'Partida registrada correctamente.',
      data: game,
    });
  } catch (error) {
    next(error);
  }
};

export const getHistory = async (req, res, next) => {
  try {
    const { categoria, estado } = req.query;
    const history = await gameService.getUserHistory(req.user.id, {
      categoria,
      estado,
    });
    res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error) {
    next(error);
  }
};

export const getStats = async (req, res, next) => {
  try {
    const stats = await gameService.getUserStats(req.user.id);
    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

export const getRanking = async (req, res, next) => {
  try {
    const ranking = await gameService.getGlobalRanking();
    res.status(200).json({
      success: true,
      data: ranking,
    });
  } catch (error) {
    next(error);
  }
};