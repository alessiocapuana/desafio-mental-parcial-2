import prisma from '../config/prisma.js';
import { AppError } from '../utils/AppError.js';

function formatGameResponse(game) {
  const preguntasRespondidas = game.questions
    ? game.questions.filter((gq) => gq.selectedOptionId !== null || gq.isCorrect !== null).length
    : game.totalQuestions;

  const respuestasIncorrectas = Math.max(preguntasRespondidas - game.correctAnswers, 0);

  return {
    id: game.id,
    usuario: game.user?.username || 'Jugador',
    categoria: game.category || 'Mixto',
    cantidadPreguntas: game.totalQuestions,
    preguntasRespondidas,
    respuestasCorrectas: game.correctAnswers,
    respuestasIncorrectas,
    puntaje: game.score,
    mejorRacha: game.bestStreak,
    duracion: game.durationMs,
    estado: game.status === 'COMPLETED' ? 'completada' : 'abandonada',
    fechaInicio: game.startedAt,
    fechaFinalizacion: game.finishedAt || game.startedAt,
    respuestas: game.questions
      ? game.questions.map((gq) => {
          const options = gq.question?.options || [];
          const selectedIndex = options.findIndex((o) => o.id === gq.selectedOptionId);
          const selectedOpt = selectedIndex >= 0 ? options[selectedIndex] : null;
          const correctOpt = options.find((o) => o.isCorrect);

          let resultado = null;
          if (gq.isCorrect === true) {
            resultado = 'correcta';
          } else if (gq.isCorrect === false && gq.selectedOptionId !== null) {
            resultado = 'incorrecta';
          } else if (gq.isCorrect === false && gq.selectedOptionId === null) {
            resultado = 'sin_responder';
          }

          return {
            preguntaId: gq.questionId,
            enunciado: gq.question?.statement || '',
            respuestaSeleccionada: selectedIndex >= 0 ? selectedIndex : null,
            respuestaSeleccionadaTexto: selectedOpt ? selectedOpt.text : 'Sin responder',
            respuestaCorrectaTexto: correctOpt ? correctOpt.text : '',
            correcta: Boolean(gq.isCorrect),
            resultado,
            puntajeObtenido: gq.isCorrect === true ? (gq.question?.points ?? 10) : 0,
          };
        })
      : [],
  };
}

export const saveGame = async (userId, payload) => {
  const {
    categoria,
    cantidadPreguntas,
    fechaInicio,
    fechaFinalizacion,
    respuestas = [],
    estado = 'completada',
  } = payload;

  const isCompleted = estado === 'completada';
  const status = isCompleted ? 'COMPLETED' : 'ABANDONED';

  const startDate = fechaInicio ? new Date(fechaInicio) : new Date();
  const endDate = fechaFinalizacion ? new Date(fechaFinalizacion) : new Date();
  const durationMs = Math.max(endDate.getTime() - startDate.getTime(), 0);

  const questionIds = respuestas
    .map((r) => Number(r.preguntaId))
    .filter((id) => Number.isInteger(id) && id > 0);

  const dbQuestions = await prisma.question.findMany({
    where: { id: { in: questionIds } },
    include: {
      options: {
        orderBy: { id: 'asc' },
      },
    },
  });

  const questionMap = new Map(dbQuestions.map((q) => [q.id, q]));

  // Reglas de negocio que dependen de la base de datos (los tipos ya los validó saveGameSchema).
  const missing = questionIds.filter((id) => !questionMap.has(id));
  if (missing.length > 0) {
    throw new AppError(`Las siguientes preguntas no existen: ${missing.join(', ')}.`, 400);
  }
  const ajenas = dbQuestions.filter((q) => q.category !== categoria);
  if (ajenas.length > 0) {
    throw new AppError(`Hay preguntas que no pertenecen a la categoría "${categoria}".`, 400);
  }
  const indiceAbandonada = respuestas.findIndex((r) => r.abandonada);
  if (isCompleted && (respuestas.length !== Number(cantidadPreguntas) || indiceAbandonada !== -1)) {
    throw new AppError('Una partida completada debe tener todas sus preguntas respondidas.', 400);
  }
  if (indiceAbandonada !== -1 && indiceAbandonada !== respuestas.length - 1) {
    throw new AppError('Solo la última pregunta puede quedar marcada como abandonada.', 400);
  }

  let score = 0;
  let correctAnswers = 0;
  let currentStreak = 0;
  let bestStreak = 0;

  const gameQuestionsCreate = [];

  for (const item of respuestas) {
    const qId = Number(item.preguntaId);
    const question = questionMap.get(qId);
    if (!question) continue;

    const correctIndex = question.options.findIndex((o) => o.isCorrect);
    const isNullOrAbandoned =
      item.abandonada ||
      item.respuestaSeleccionada === null ||
      item.respuestaSeleccionada === undefined;

    const selectedIndex = isNullOrAbandoned ? -1 : Number(item.respuestaSeleccionada);
    const selectedOption =
      selectedIndex >= 0 && selectedIndex < question.options.length
        ? question.options[selectedIndex]
        : null;

    const isCorrect = !isNullOrAbandoned && selectedIndex === correctIndex;

    if (isCorrect) {
      score += question.points;
      correctAnswers += 1;
      currentStreak += 1;
      bestStreak = Math.max(bestStreak, currentStreak);
    } else {
      currentStreak = 0;
    }

    gameQuestionsCreate.push({
      questionId: qId,
      selectedOptionId: selectedOption ? selectedOption.id : null,
      isCorrect: item.abandonada ? null : isCorrect,
    });
  }

  const createdGame = await prisma.game.create({
    data: {
      userId,
      category: categoria || 'Mixto',
      score: isCompleted ? score : 0,
      correctAnswers,
      totalQuestions: Number(cantidadPreguntas) || respuestas.length || 5,
      bestStreak,
      durationMs,
      status,
      startedAt: startDate,
      finishedAt: endDate,
      questions: {
        create: gameQuestionsCreate,
      },
    },
    include: {
      user: { select: { username: true } },
      questions: {
        include: {
          question: {
            include: {
              options: { orderBy: { id: 'asc' } },
            },
          },
        },
      },
    },
  });

  return formatGameResponse(createdGame);
};

export const getUserHistory = async (userId, { categoria, estado } = {}) => {
  const statusFilter =
    estado === 'completada'
      ? 'COMPLETED'
      : estado === 'abandonada'
      ? 'ABANDONED'
      : undefined;

  const games = await prisma.game.findMany({
    where: {
      userId,
      ...(categoria && { category: categoria }),
      ...(statusFilter && { status: statusFilter }),
    },
    include: {
      user: { select: { username: true } },
      questions: {
        include: {
          question: {
            include: {
              options: { orderBy: { id: 'asc' } },
            },
          },
        },
      },
    },
    orderBy: { finishedAt: 'desc' },
  });

  return games.map(formatGameResponse);
};

export const getUserStats = async (userId) => {
  const games = await prisma.game.findMany({
    where: { userId },
  });

  const completedGames = games.filter((g) => g.status === 'COMPLETED');
  const totalPartidas = completedGames.length;
  const totalPreguntas = completedGames.reduce((acc, g) => acc + g.totalQuestions, 0);
  const totalCorrectas = completedGames.reduce((acc, g) => acc + g.correctAnswers, 0);
  const puntajeTotal = completedGames.reduce((acc, g) => acc + g.score, 0);
  const puntajeMasAlto = completedGames.reduce((max, g) => Math.max(max, g.score), 0);
  const mejorRachaGlobal = completedGames.reduce((max, g) => Math.max(max, g.bestStreak), 0);

  return {
    totalPartidas,
    totalPreguntas,
    porcentajeAciertos:
      totalPreguntas > 0 ? Math.round((totalCorrectas / totalPreguntas) * 100) : 0,
    puntajeMasAlto,
    mejorRachaGlobal,
    puntajeTotal,
  };
};

export const getGlobalRanking = async () => {
  // Solo partidas COMPLETED; las ABANDONED quedan fuera del ranking
  const topGames = await prisma.game.findMany({
    where: { status: 'COMPLETED' },
    include: {
      user: { select: { username: true } },
    },
    orderBy: [
      { score: 'desc' },
      { durationMs: 'asc' },
      { finishedAt: 'asc' },
    ],
    take: 10,
  });

  return topGames.map(formatGameResponse);
};