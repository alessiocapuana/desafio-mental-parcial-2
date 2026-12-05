import prisma from '../config/prisma.js';
import { AppError } from '../utils/AppError.js';

export const getAllQuestions = async (category) => {
  const where = {
    isActive: true,
    ...(category && category !== 'Todas' && { category }),
  };

  return prisma.question.findMany({
    where,
    include: {
      options: {
        orderBy: { id: 'asc' },
        select: {
          id: true,
          text: true,
          isCorrect: true,
        },
      },
    },
    orderBy: { id: 'desc' },
  });
};

export const getCategoriesSummary = async () => {
  const grouped = await prisma.question.groupBy({
    by: ['category'],
    where: { isActive: true },
    _count: { id: true },
    orderBy: { category: 'asc' },
  });

  return grouped.map((item) => ({
    category: item.category,
    questionCount: item._count.id,
  }));
};

export const getQuestionById = async (id) => {
  const question = await prisma.question.findFirst({
    where: { id, isActive: true },
    include: {
      options: {
        orderBy: { id: 'asc' },
        select: {
          id: true,
          text: true,
          isCorrect: true,
        },
      },
    },
  });

  if (!question) {
    throw new AppError('La pregunta solicitada no existe.', 404);
  }

  return question;
};

export const checkAnswer = async (questionId, respuestaSeleccionada) => {
  const question = await prisma.question.findFirst({
    where: { id: questionId, isActive: true },
    include: {
      options: {
        orderBy: { id: 'asc' },
      },
    },
  });

  if (!question) {
    throw new AppError('La pregunta solicitada no existe.', 404);
  }

  const correctIndex = question.options.findIndex((opt) => opt.isCorrect);
  const correctOption = question.options[correctIndex];

  const isTimeoutOrNull =
    respuestaSeleccionada === null || respuestaSeleccionada === undefined;
  const selectedIndex = isTimeoutOrNull ? -1 : Number(respuestaSeleccionada);
  const isCorrect = !isTimeoutOrNull && selectedIndex === correctIndex;

  return {
    correcta: isCorrect,
    puntajeObtenido: isCorrect ? question.points : 0,
    respuestaCorrecta: correctIndex,
    respuestaCorrectaTexto: correctOption ? correctOption.text : '',
  };
};

export const createQuestion = async ({ statement, category, points, options }) => {
  return prisma.question.create({
    data: {
      statement,
      category,
      points: points ?? 10,
      options: {
        create: options.map((opt) => ({
          text: opt.text,
          isCorrect: opt.isCorrect,
        })),
      },
    },
    include: {
      options: {
        orderBy: { id: 'asc' },
        select: {
          id: true,
          text: true,
          isCorrect: true,
        },
      },
    },
  });
};

export const updateQuestion = async (id, { statement, category, points, options }) => {
  return prisma.$transaction(async (tx) => {
    await tx.option.deleteMany({
      where: { questionId: id },
    });

    return tx.question.update({
      where: { id },
      data: {
        statement,
        category,
        points: points ?? 10,
        options: {
          create: options.map((opt) => ({
            text: opt.text,
            isCorrect: opt.isCorrect,
          })),
        },
      },
      include: {
        options: {
          orderBy: { id: 'asc' },
          select: {
            id: true,
            text: true,
            isCorrect: true,
          },
        },
      },
    });
  });
};

export const deleteQuestion = async (id) => {
  const usageCount = await prisma.gameQuestion.count({
    where: { questionId: id },
  });

  if (usageCount > 0) {
    await prisma.question.update({
      where: { id },
      data: { isActive: false },
    });
    return {
      softDeleted: true,
      message: 'Pregunta desactivada del banco (se conserva en el historial de partidas previas).',
    };
  }

  await prisma.question.delete({
    where: { id },
  });

  return {
    softDeleted: false,
    message: 'Pregunta eliminada definitivamente del sistema.',
  };
};