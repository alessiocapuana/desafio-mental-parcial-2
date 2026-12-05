const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

export const SESSION_EXPIRED_EVENT = "auth:session-expired";

async function request(endpoint, options = {}) {
  const token = localStorage.getItem("token");

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const payload = await response.json().catch(() => ({}));

  if (response.status === 401 && token && endpoint !== "/auth/login") {
    localStorage.removeItem("token");
    window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
  }

  if (!response.ok) {
    const detailedError = Array.isArray(payload.errors) && payload.errors.length > 0
      ? payload.errors[0]
      : payload.message;
    throw new Error(detailedError || "Error al comunicarse con el servidor");
  }

  return payload.data !== undefined ? payload.data : payload;
}

function normalizeUser(user) {
  if (!user) return null;
  return {
    ...user,
    name: user.name || user.username,
  };
}

function normalizeQuestion(q) {
  const rawOptions = Array.isArray(q.options) ? q.options : [];
  const correctIndex = rawOptions.findIndex((opt) => opt.isCorrect === true);

  return {
    ...q,
    enunciado: q.enunciado || q.statement,
    categoria: q.categoria || q.category,
    puntaje: q.puntaje ?? q.points ?? 10,
    opciones: q.opciones || rawOptions.map((opt) => opt.text),
    options: rawOptions,
    respuestaCorrecta:
      q.respuestaCorrecta !== undefined
        ? q.respuestaCorrecta
        : correctIndex >= 0
        ? correctIndex
        : 0,
  };
}

export const api = {
  login: async (credentials) => {
    const data = await request("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
    return {
      ...data,
      user: normalizeUser(data.user),
    };
  },

  register: async (userData) => {
    const data = await request("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        username: userData.username || userData.name,
        email: userData.email,
        password: userData.password,
      }),
    });
    return {
      ...data,
      user: normalizeUser(data.user),
    };
  },

  getProfile: async () => {
    const user = await request("/auth/me");
    return normalizeUser(user);
  },

  getQuestions: async (params = {}) => {
    const { limit, ...filterParams } = params;
    const query = new URLSearchParams(filterParams).toString();
    const list = await request(`/questions${query ? `?${query}` : ""}`);
    const normalized = Array.isArray(list) ? list.map(normalizeQuestion) : [];

    if (limit) {
      const shuffled = [...normalized].sort(() => Math.random() - 0.5);
      return shuffled.slice(0, Number(limit));
    }

    return normalized;
  },

  checkAnswer: (id, respuestaSeleccionada) =>
    request(`/questions/${id}/check`, {
      method: "POST",
      body: JSON.stringify({ respuestaSeleccionada }),
    }),

  createQuestion: async (questionData) =>
    normalizeQuestion(
      await request("/questions", {
        method: "POST",
        body: JSON.stringify(questionData),
      })
    ),

  updateQuestion: async (id, questionData) =>
    normalizeQuestion(
      await request(`/questions/${id}`, {
        method: "PUT",
        body: JSON.stringify(questionData),
      })
    ),

  deleteQuestion: (id) =>
    request(`/questions/${id}`, {
      method: "DELETE",
    }),

  saveGame: (gameData) =>
    request("/games", {
      method: "POST",
      body: JSON.stringify(gameData),
    }),

  getHistory: (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== "")
    );
    const query = new URLSearchParams(cleanParams).toString();
    return request(`/games/history${query ? `?${query}` : ""}`);
  },

  getStats: () => request("/games/stats"),

  getRanking: () => request("/games/ranking"),
};