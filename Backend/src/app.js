import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import authRoutes from './routes/auth.routes.js';
import questionRoutes from './routes/question.routes.js';
import gameRoutes from './routes/game.routes.js';
import { errorHandler } from './middlewares/error.middleware.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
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

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});