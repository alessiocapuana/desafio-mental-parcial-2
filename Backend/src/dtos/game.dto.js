import Joi from "joi";

const respuestaSchema = Joi.object({
  preguntaId: Joi.alternatives().try(Joi.string(), Joi.number()).required(),
  respuestaSeleccionada: Joi.number().integer().min(0).max(3).allow(null).required(),
  abandonada: Joi.boolean().default(false),
});

export const gameSchema = Joi.object({
  categoria: Joi.string().required(),
  cantidadPreguntas: Joi.number().integer().valid(5, 10).required(),
  fechaInicio: Joi.string().isoDate().required(),
  fechaFinalizacion: Joi.string().isoDate().required(),
  respuestas: Joi.array().items(respuestaSchema).min(1).max(10).required(),
  estado: Joi.string().valid("completada", "abandonada").required(),
});
