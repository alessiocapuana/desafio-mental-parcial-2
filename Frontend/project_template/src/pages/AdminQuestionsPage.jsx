import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { useToast } from "../context/ToastContext";
import QuestionFormModal from "../components/admin/QuestionFormModal";
import ConfirmModal from "../components/common/ConfirmModal";

const CATEGORIAS_BASE = [
  "Historia y cultura",
  "Ciencia y naturaleza",
  "Geografía",
  "Informática y programación",
];

export function AdminQuestionsPage() {
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();

  const [preguntas, setPreguntas] = useState([]);
  const [filtroCategoria, setFiltroCategoria] = useState("Todas");
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);

  // Estado para modal de alta / edición
  const [modalFormAbierto, setModalFormAbierto] = useState(false);
  const [preguntaEditando, setPreguntaEditando] = useState(null);
  const [guardando, setGuardando] = useState(false);

  // Estado para modal de confirmación de eliminación
  const [preguntaAEliminar, setPreguntaAEliminar] = useState(null);
  const [eliminando, setEliminando] = useState(false);

  const cargarPreguntas = useCallback(async () => {
    setCargando(true);
    try {
      const params =
        filtroCategoria !== "Todas" ? { category: filtroCategoria } : {};
      const data = await api.getQuestions(params);
      setPreguntas(data);
    } catch (err) {
      showError(err.message || "Error al cargar el banco de preguntas.");
    } finally {
      setCargando(false);
    }
  }, [filtroCategoria, showError]);

  useEffect(() => {
    cargarPreguntas();
  }, [cargarPreguntas]);

  const categoriasDisponibles = useMemo(() => {
    return Array.from(
      new Set([
        ...CATEGORIAS_BASE,
        ...preguntas.map((p) => p.categoria).filter(Boolean),
      ])
    );
  }, [preguntas]);

  function abrirModalCrear() {
    setPreguntaEditando(null);
    setModalFormAbierto(true);
  }

  function abrirModalEditar(pregunta) {
    setPreguntaEditando(pregunta);
    setModalFormAbierto(true);
  }

  function cerrarModalForm() {
    if (guardando) return;
    setModalFormAbierto(false);
    setPreguntaEditando(null);
  }

  async function handleGuardarPregunta(payload) {
    setGuardando(true);
    try {
      if (preguntaEditando) {
        await api.updateQuestion(preguntaEditando.id, payload);
        showSuccess("Pregunta actualizada correctamente.");
      } else {
        await api.createQuestion(payload);
        showSuccess("Pregunta agregada al banco correctamente.");
      }

      setModalFormAbierto(false);
      setPreguntaEditando(null);
      await cargarPreguntas();
    } catch (err) {
      showError(err.message || "No se pudo guardar la pregunta.");
    } finally {
      setGuardando(false);
    }
  }

  async function confirmarEliminacion() {
    if (!preguntaAEliminar) return;

    setEliminando(true);
    try {
      const res = await api.deleteQuestion(preguntaAEliminar.id);
      showSuccess(res?.message || "Pregunta eliminada correctamente.");
      setPreguntaAEliminar(null);
      await cargarPreguntas();
    } catch (err) {
      showError(err.message || "No se pudo eliminar la pregunta.");
    } finally {
      setEliminando(false);
    }
  }

  const preguntasVisibles = preguntas.filter((p) =>
    p.enunciado.toLowerCase().includes(busqueda.trim().toLowerCase())
  );

  return (
    <section className="pantalla pantalla-contenido">
      <div className="encabezado-pantalla">
        <div>
          <p className="sobrelinea">ADMINISTRACIÓN / BANCO DE PREGUNTAS</p>
          <h1>Gestión de preguntas</h1>
          <p>
            Panel exclusivo para administradores: dá de alta nuevas preguntas,
            editá las existentes o eliminá las que no correspondan.
          </p>
        </div>
        <span className="sello sello-grande">AD</span>
      </div>

      <div className="panel-listado">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            marginBottom: "16px",
          }}
        >
          <h2 style={{ margin: 0 }}>
            Banco de preguntas ({preguntasVisibles.length})
          </h2>

          <button
            type="button"
            className="boton-principal"
            onClick={abrirModalCrear}
          >
            + Nueva pregunta
          </button>
        </div>

        <div className="admin-filtros-barra">
          <div className="admin-campo">
            <label htmlFor="admin-busqueda">Buscar por enunciado</label>
            <input
              type="text"
              id="admin-busqueda"
              placeholder="Ej: Muro de Berlín, Amazonas, Shakespeare..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>

          <div className="admin-campo">
            <label htmlFor="admin-filtro-cat">Filtrar por categoría</label>
            <select
              id="admin-filtro-cat"
              value={filtroCategoria}
              onChange={(e) => setFiltroCategoria(e.target.value)}
            >
              <option value="Todas">Todas las categorías</option>
              {categoriasDisponibles.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {cargando ? (
          <p>Cargando preguntas...</p>
        ) : preguntasVisibles.length === 0 ? (
          <p>No hay preguntas que coincidan con el filtro.</p>
        ) : (
          <div className="admin-grid-preguntas">
            {preguntasVisibles.map((p) => (
              <article key={p.id} className="tarjeta-admin-pregunta">
                <div>
                  <div className="tarjeta-admin-top">
                    <span className="admin-badge-categoria">
                      {p.categoria} · {p.puntaje || 10} PTS
                    </span>

                    <div className="admin-acciones-card">
                      <button
                        type="button"
                        className="btn-admin-editar"
                        onClick={() => abrirModalEditar(p)}
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        className="btn-admin-eliminar"
                        onClick={() => setPreguntaAEliminar(p)}
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>

                  <h3 style={{ marginTop: "12px" }}>{p.enunciado}</h3>
                </div>

                <div className="admin-opciones-grid">
                  {p.opciones.map((op, i) => (
                    <div
                      key={i}
                      className={`admin-opcion-item ${
                        i === p.respuestaCorrecta ? "es-correcta" : ""
                      }`}
                    >
                      {op} {i === p.respuestaCorrecta ? "✓" : ""}
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        className="boton-secundario"
        onClick={() => navigate("/")}
      >
        <span aria-hidden="true">←</span>
        <span>Volver al menú</span>
      </button>

      <QuestionFormModal
        isOpen={modalFormAbierto}
        onClose={cerrarModalForm}
        onSubmit={handleGuardarPregunta}
        initialData={preguntaEditando}
        isSubmitting={guardando}
      />

      <ConfirmModal
        isOpen={Boolean(preguntaAEliminar)}
        onClose={() => !eliminando && setPreguntaAEliminar(null)}
        onConfirm={confirmarEliminacion}
        title="¿Eliminar pregunta del banco?"
        message={
          preguntaAEliminar
            ? `Estás por eliminar "${preguntaAEliminar.enunciado}". Si ya fue utilizada en partidas anteriores, se desactivará para preservar el historial.`
            : ""
        }
        confirmText="Sí, eliminar"
        cancelText="Cancelar"
        variant="danger"
        isLoading={eliminando}
      />
    </section>
  );
}