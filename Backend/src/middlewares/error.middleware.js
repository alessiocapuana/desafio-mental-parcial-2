import { Prisma } from '@prisma/client';

export const errorHandler = (err, req, res, next) => {
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const fields = err.meta?.target ? ` (${err.meta.target})` : '';
      return res.status(409).json({
        success: false,
        message: `Ya existe un registro con esos datos únicos${fields}.`,
      });
    }

    if (err.code === 'P2025') {
      return res.status(404).json({
        success: false,
        message: 'El registro solicitado no fue encontrado en la base de datos.',
      });
    }

    if (err.code === 'P2003') {
      return res.status(400).json({
        success: false,
        message: 'Operación inválida por restricción de integridad referencial.',
      });
    }
  }

  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Token de autenticación inválido.',
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'El token de autenticación ha expirado.',
    });
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Error interno del servidor.';

  if (statusCode === 500) {
    console.error('Error no controlado:', err);
  }

  return res.status(statusCode).json({
    success: false,
    message,
    ...(err.errors && { errors: err.errors }),
  });
};