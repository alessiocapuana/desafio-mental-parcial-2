import Joi from 'joi';

export const registerSchema = Joi.object({
  username: Joi.string().trim().min(3).max(50).required().messages({
    'string.min': 'El nombre de usuario debe tener al menos 3 caracteres.',
    'string.max': 'El nombre de usuario no puede superar los 50 caracteres.',
    'any.required': 'El nombre de usuario es obligatorio.',
  }),
  email: Joi.string().trim().email().max(100).required().messages({
    'string.email': 'El formato del correo electrónico no es válido.',
    'any.required': 'El correo electrónico es obligatorio.',
  }),
  password: Joi.string().min(6).max(100).required().messages({
    'string.min': 'La contraseña debe tener al menos 6 caracteres.',
    'any.required': 'La contraseña es obligatoria.',
  }),
});

export const loginSchema = Joi.object({
  email: Joi.string().trim().email().required().messages({
    'string.email': 'El formato del correo electrónico no es válido.',
    'any.required': 'El correo electrónico es obligatorio.',
  }),
  password: Joi.string().required().messages({
    'any.required': 'La contraseña es obligatoria.',
  }),
});