import prisma from '../config/prisma.js';

export const checkResourceExists = (modelName, paramName = 'id') => {
  return async (req, res, next) => {
    try {
      const rawId = req.params[paramName];
      const id = Number(rawId);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          success: false,
          message: `El parámetro '${paramName}' debe ser un número entero válido.`,
        });
      }

      const whereClause = modelName === 'question'
        ? { id, isActive: true }
        : { id };

      const record = await prisma[modelName].findFirst({
        where: whereClause,
      });

      if (!record) {
        return res.status(404).json({
          success: false,
          message: 'El recurso solicitado no existe.',
        });
      }

      req.resource = record;
      next();
    } catch (error) {
      next(error);
    }
  };
};