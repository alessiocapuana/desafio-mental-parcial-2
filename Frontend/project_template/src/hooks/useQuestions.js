import { useCallback, useEffect, useState } from "react";
import { api } from "../services/api";

// Encapsula el estado y las operaciones CRUD del banco de preguntas (panel admin).
export function useQuestions(categoria = "Todas") {
  const [preguntas, setPreguntas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const cargarPreguntas = useCallback(async () => {
    try {
      setCargando(true);
      setError(null);
      const params = categoria !== "Todas" ? { category: categoria } : {};
      setPreguntas(await api.getQuestions(params));
    } catch (err) {
      setError(err.message || "Error al cargar el banco de preguntas.");
    } finally {
      setCargando(false);
    }
  }, [categoria]);

  useEffect(() => {
    cargarPreguntas();
  }, [cargarPreguntas]);

  async function crearPregunta(datos) {
    const nueva = await api.createQuestion(datos);
    if (categoria === "Todas" || nueva.categoria === categoria) {
      setPreguntas((actuales) => [nueva, ...actuales]);
    }
    return nueva;
  }

  async function actualizarPregunta(id, datos) {
    const actualizada = await api.updateQuestion(id, datos);
    setPreguntas((actuales) =>
      actuales
        .map((p) => (p.id === id ? actualizada : p))
        .filter((p) => categoria === "Todas" || p.categoria === categoria)
    );
    return actualizada;
  }

  async function eliminarPregunta(id) {
    const resultado = await api.deleteQuestion(id);
    setPreguntas((actuales) => actuales.filter((p) => p.id !== id));
    return resultado;
  }

  return {
    preguntas,
    cargando,
    error,
    cargarPreguntas,
    crearPregunta,
    actualizarPregunta,
    eliminarPregunta,
  };
}
