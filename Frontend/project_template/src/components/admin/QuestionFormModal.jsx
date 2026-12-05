import { useState, useEffect } from 'react';
import Modal from '../common/Modal';

const CATEGORIAS_VALIDAS = [
  'Historia y cultura',
  'Ciencia y naturaleza',
  'Geografía',
  'Informática y programación',
];

const EMPTY_OPTIONS = [
  { text: '', isCorrect: true },
  { text: '', isCorrect: false },
  { text: '', isCorrect: false },
  { text: '', isCorrect: false },
];

export default function QuestionFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData = null,
  isSubmitting = false,
}) {
  const [statement, setStatement] = useState('');
  const [category, setCategory] = useState(CATEGORIAS_VALIDAS[0]);
  const [points, setPoints] = useState(10);
  const [options, setOptions] = useState(EMPTY_OPTIONS);

  useEffect(() => {
    if (initialData) {
      setStatement(initialData.statement || '');
      setCategory(
        CATEGORIAS_VALIDAS.includes(initialData.category)
          ? initialData.category
          : CATEGORIAS_VALIDAS[0]
      );
      setPoints(initialData.points || 10);
      setOptions(
        initialData.options?.length === 4
          ? initialData.options.map((o) => ({ text: o.text, isCorrect: o.isCorrect }))
          : EMPTY_OPTIONS
      );
    } else {
      setStatement('');
      setCategory(CATEGORIAS_VALIDAS[0]);
      setPoints(10);
      setOptions(EMPTY_OPTIONS.map((o) => ({ ...o })));
    }
  }, [initialData, isOpen]);

  const handleOptionTextChange = (index, value) => {
    setOptions((prev) =>
      prev.map((opt, idx) => (idx === index ? { ...opt, text: value } : opt))
    );
  };

  const handleCorrectChange = (correctIndex) => {
    setOptions((prev) =>
      prev.map((opt, idx) => ({ ...opt, isCorrect: idx === correctIndex }))
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      statement: statement.trim(),
      category,
      points: Number(points),
      options: options.map((opt) => ({
        text: opt.text.trim(),
        isCorrect: opt.isCorrect,
      })),
    });
  };

  const inputStyle = {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid #475569',
    backgroundColor: '#0f172a',
    color: '#f8fafc',
    fontSize: '0.95rem',
    boxSizing: 'border-box',
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Editar Pregunta' : 'Nueva Pregunta'}
      maxWidth="600px"
    >
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', color: '#cbd5e1' }}>
            Enunciado de la pregunta
          </label>
          <textarea
            required
            minLength={5}
            rows={3}
            value={statement}
            onChange={(e) => setStatement(e.target.value)}
            placeholder="Escribe aquí la pregunta..."
            style={{ ...inputStyle, resize: 'vertical' }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', color: '#cbd5e1' }}>
              Categoría
            </label>
            <select
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={inputStyle}
            >
              {CATEGORIAS_VALIDAS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', color: '#cbd5e1' }}>
              Puntaje
            </label>
            <input
              type="number"
              required
              min={1}
              max={100}
              value={points}
              onChange={(e) => setPoints(e.target.value)}
              style={inputStyle}
            />
          </div>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#cbd5e1' }}>
            Opciones de respuesta (selecciona la única correcta)
          </label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {options.map((opt, index) => (
              <div
                key={index}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '8px 10px',
                  borderRadius: '8px',
                  backgroundColor: opt.isCorrect ? 'rgba(34, 197, 94, 0.12)' : '#0f172a',
                  border: opt.isCorrect ? '1px solid #22c55e' : '1px solid #334155',
                }}
              >
                <input
                  type="radio"
                  name="correctOption"
                  checked={opt.isCorrect}
                  onChange={() => handleCorrectChange(index)}
                  title="Marcar como respuesta correcta"
                  style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#22c55e' }}
                />
                <input
                  type="text"
                  required
                  value={opt.text}
                  onChange={(e) => handleOptionTextChange(index, e.target.value)}
                  placeholder={`Opción ${index + 1}`}
                  style={{
                    flex: 1,
                    background: 'transparent',
                    border: 'none',
                    color: '#f8fafc',
                    outline: 'none',
                    fontSize: '0.95rem',
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            style={{
              padding: '10px 16px',
              borderRadius: '8px',
              border: '1px solid #475569',
              backgroundColor: 'transparent',
              color: '#e2e8f0',
              cursor: 'pointer',
            }}
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            style={{
              padding: '10px 18px',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: '#2563eb',
              color: '#ffffff',
              fontWeight: 600,
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
            }}
          >
            {isSubmitting ? 'Guardando...' : initialData ? 'Guardar Cambios' : 'Crear Pregunta'}
          </button>
        </div>
      </form>
    </Modal>
  );
}