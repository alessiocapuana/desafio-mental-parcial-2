import jwt from 'jsonwebtoken';

// Única fuente de firma/verificación de tokens. JWT_SECRET es obligatorio (se valida al iniciar app.js).
export const generateToken = (user) =>
  jwt.sign(
    { id: user.id, username: user.username, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
  );

export const verifyToken = (token) => jwt.verify(token, process.env.JWT_SECRET);
