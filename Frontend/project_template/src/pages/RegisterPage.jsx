import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { WelcomePanel } from "../components/WelcomePanel";

export function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { register } = useAuth();
  const { showSuccess, showError } = useToast();

  async function handleSubmit(e) {
    e.preventDefault();

    const nombreLimpio = name.trim();
    const emailLimpio = email.trim().toLowerCase();

    if (!nombreLimpio || !emailLimpio || !password || !confirmPassword) {
      showError("Completá todos los campos para continuar.");
      return;
    }

    const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formatoEmail.test(emailLimpio)) {
      showError("Ingresá un correo electrónico válido.");
      return;
    }

    if (nombreLimpio.length < 3 || nombreLimpio.length > 30) {
      showError("El nombre de usuario debe tener entre 3 y 30 caracteres.");
      return;
    }

    if (password.length < 6) {
      showError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (password !== confirmPassword) {
      showError("Las contraseñas no coinciden.");
      return;
    }

    setSubmitting(true);
    try {
      await register(nombreLimpio, emailLimpio, password);
      showSuccess("¡Cuenta creada correctamente! Ya podés iniciar sesión.");
      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      showError(err.message || "No se pudo crear la cuenta.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="pantalla pantalla-acceso">
      <div className="panel-formulario">
        <div className="etiqueta-seccion">
          <span className="indicador"></span>
          NUEVO JUGADOR
        </div>

        <h1>Registro</h1>
        <p className="texto-introduccion">
          Creá tu cuenta para guardar tus resultados y seguir tu progreso.
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <label htmlFor="nombre-registro">Nombre de usuario</label>
          <input
            type="text"
            id="nombre-registro"
            placeholder="Ingresá tu nombre"
            autoComplete="username"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label htmlFor="email-registro">Correo electrónico</label>
          <input
            type="email"
            id="email-registro"
            placeholder="nombre@correo.com"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label htmlFor="password-registro">Contraseña</label>
          <input
            type="password"
            id="password-registro"
            placeholder="Creá una contraseña"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <label htmlFor="confirmar-password-registro">
            Confirmar contraseña
          </label>
          <input
            type="password"
            id="confirmar-password-registro"
            placeholder="Volvé a ingresar la contraseña"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            className="boton-principal"
            disabled={submitting}
          >
            {submitting ? "Creando cuenta..." : "Crear cuenta"}
            <span aria-hidden="true">→</span>
          </button>
        </form>

        <p className="texto-alternativo">
          ¿Ya tenés una cuenta?
          <Link to="/login" className="boton-enlace">
            Iniciar sesión
          </Link>
        </p>
      </div>

      <WelcomePanel
        edicion="02 / EMPEZÁ TU RECORRIDO"
        sobrelinea="TODO EMPIEZA CON UNA PREGUNTA"
        tituloPrincipal="Tu lugar en el ranking"
        tituloDestacado="se construye jugando."
        descripcion="Registrá tu cuenta, acumulá puntaje y consultá tu historial. Cada partida suma una nueva marca en tu recorrido."
        datoNumero="01"
        datoTitulo="Un punto de partida."
        datoSubtitulo="Muchas formas de superarte."
      />
    </section>
  );
}