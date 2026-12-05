import Joi from 'joi';
import { CATEGORIAS_VALIDAS } from './question.dto.js';

const respuestaSchema = Joi.object({
  preguntaId: Joi.number().integer().positive().required().messages({
    'any.required': 'Cada respuesta debe indicar el ID de la pregunta.',
  }),
  // Índice de la opción elegida (0-3). null = tiempo agotado o pregunta abandonada.
  respuestaSeleccionada: Joi.number().integer().min(0).max(3).allow(null).required().messages({
    'number.min': 'La respuesta seleccionada debe ser un índice entre 0 y 3.',
    'number.max': 'La respuesta seleccionada debe ser un índice entre 0 y 3.',
    'any.required': 'Cada respuesta debe incluir respuestaSeleccionada (puede ser null).',
  }),
  abandonada: Joi.boolean().optional(),
});

export const saveGameSchema = Joi.object({
  categoria: Joi.string().trim().valid(...CATEGORIAS_VALIDAS).required().messages({
    'any.only': `La categoría debe ser una de las siguientes: ${CATEGORIAS_VALIDAS.join(', ')}.`,
    'any.required': 'La categoría de la partida es obligatoria.',
  }),
  cantidadPreguntas: Joi.number().integer().valid(5, 10).required().messages({
    'any.only': 'La cantidad de preguntas debe ser 5 o 10.',
    'any.required': 'La cantidad de preguntas es obligatoria.',
  }),
  fechaInicio: Joi.date().iso().required().messages({
    'date.format': 'fechaInicio debe tener formato ISO.',
    'any.required': 'La fecha de inicio es obligatoria.',
  }),
  fechaFinalizacion: Joi.date().iso().min(Joi.ref('fechaInicio')).required().messages({
    'date.format': 'fechaFinalizacion debe tener formato ISO.',
    'date.min': 'La fecha de finalización no puede ser anterior a la de inicio.',
    'any.required': 'La fecha de finalización es obligatoria.',
  }),
  estado: Joi.string().valid('completada', 'abandonada').required().messages({
    'any.only': "El estado debe ser 'completada' o 'abandonada'.",
    'any.required': 'El estado de la partida es obligatorio.',
  }),
  respuestas: Joi.array()
    .items(respuestaSchema)
    .max(Joi.ref('cantidadPreguntas'))
    .unique('preguntaId')
    .required()
    .messages({
      'array.max': 'Hay más respuestas que preguntas en la partida.',
      'array.unique': 'No se puede responder dos veces la misma pregunta.',
      'any.required': 'Las respuestas de la partida son obligatorias.',
    }),
});

export const checkAnswerSchema = Joi.object({
  respuestaSeleccionada: Joi.number().integer().min(0).max(3).allow(null).required().messages({
    'number.min': 'La respuesta seleccionada debe ser un índice entre 0 y 3.',
    'number.max': 'La respuesta seleccionada debe ser un índice entre 0 y 3.',
    'any.required': 'Debe enviarse respuestaSeleccionada (null si se agotó el tiempo).',
  }),
});
