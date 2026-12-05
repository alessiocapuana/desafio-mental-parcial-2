import Joi from 'joi';

export const CATEGORIAS_VALIDAS = [
  'Historia y cultura',
  'Ciencia y naturaleza',
  'Geografía',
  'Informática y programación',
];

const optionSchema = Joi.object({
  id: Joi.number().integer().positive().optional(),
  text: Joi.string().trim().min(1).max(255).required().messages({
    'string.empty': 'El texto de la opción no puede estar vacío.',
    'any.required': 'El texto de cada opción es obligatorio.',
  }),
  isCorrect: Joi.boolean().required().messages({
    'boolean.base': 'El campo isCorrect debe ser booleano.',
    'any.required': 'Debe indicarse si la opción es correcta.',
  }),
});

export const questionSchema = Joi.object({
  statement: Joi.string().trim().min(5).required().messages({
    'string.min': 'El enunciado debe tener al menos 5 caracteres.',
    'any.required': 'El enunciado de la pregunta es obligatorio.',
  }),
  category: Joi.string()
    .trim()
    .valid(...CATEGORIAS_VALIDAS)
    .required()
    .messages({
      'any.only': `La categoría debe ser una de las siguientes: ${CATEGORIAS_VALIDAS.join(', ')}.`,
      'any.required': 'La categoría es obligatoria.',
    }),
  points: Joi.number().integer().min(1).max(100).default(10).messages({
    'number.min': 'El puntaje mínimo es 1.',
    'number.max': 'El puntaje máximo es 100.',
  }),
  options: Joi.array()
    .items(optionSchema)
    .length(4)
    .required()
    .custom((options, helpers) => {
      const correctCount = options.filter((opt) => opt.isCorrect === true).length;
      if (correctCount !== 1) {
        return helpers.message(
          'La pregunta debe tener exactamente una única respuesta correcta.'
        );
      }
      return options;
    })
    .messages({
      'array.length': 'La pregunta debe contener exactamente 4 opciones.',
      'any.required': 'Las opciones de respuesta son obligatorias.',
    }),
});