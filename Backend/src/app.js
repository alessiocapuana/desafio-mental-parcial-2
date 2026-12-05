import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import authRoutes from './routes/auth.routes.js';
import questionRoutes from './routes/question.routes.js';
import gameRoutes from './routes/game.routes.js';
import { errorHandler } from './middlewares/error.middleware.js';
import prisma from './config/prisma.js';

// Sin estas variables el servidor no puede firmar tokens ni conectarse a MySQL.
const REQUIRED_ENV = ['DATABASE_URL', 'JWT_SECRET'];
const missingEnv = REQUIRED_ENV.filter((key) => !process.env[key]);
if (missingEnv.length > 0) {
  console.error(`Faltan variables de entorno: ${missingEnv.join(', ')}. Revisá Backend/.env (ver .env.example).`);
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json());

// Rutas de la API
app.use('/api/auth', authRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/games', gameRoutes);

// Ruta base de salud
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'API Desafío Mental operativa' });
});

// Middleware 404 para rutas inexistentes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
  });
});

// Middleware centralizado de manejo de errores
app.use(errorHandler);

const server = app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});

// Cierre ordenado del servidor y del pool de conexiones de Prisma.
const shutdown = () => {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);