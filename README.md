# 🧠 Desafío Mental — Aplicación Full-Stack (React + Node.js/Express)

> **Proyecto correspondiente al Examen Final — Plataformas de Desarrollo** (tomando como base el Segundo Parcial).  
> Aplicación web de trivia **Desafío Mental** con arquitectura **Cliente-Servidor**: **API REST** con persistencia en **MySQL mediante Prisma ORM**, middlewares propios de validación, autenticación mediante **JWT**, control de acceso por **roles** (`USER` / `ADMIN`) y una interfaz **SPA** desarrollada en **React**.

---

## 📋 Tabla de contenidos

1. [Arquitectura y tecnologías utilizadas](#-arquitectura-y-tecnologías-utilizadas)
2. [Estructura del proyecto](#-estructura-del-proyecto)
3. [Requisitos previos](#-requisitos-previos)
4. [Instalación y configuración (paso a paso)](#-instalación-y-configuración-paso-a-paso)
5. [Ejecución de ambos proyectos](#-ejecución-de-ambos-proyectos)
6. [Credenciales de prueba y roles](#-credenciales-de-prueba-y-roles)
7. [Funcionalidades principales](#-funcionalidades-principales)
8. [Endpoints de la API REST](#-endpoints-de-la-api-rest)

---

## 🛠️ Arquitectura y tecnologías utilizadas

El sistema está dividido en **dos aplicaciones independientes** que se comunican mediante peticiones HTTP en formato JSON:

### **Frontend (SPA)**
- **React** + **Vite**: Construcción de la interfaz de usuario mediante componentes reutilizables.
- **React Router DOM**: Navegación fluida sin recarga de página y protección de rutas privadas según autenticación y rol, incluyendo una **pantalla dedicada de Error 403 (Acceso denegado)** para accesos no autorizados.
- **Context API (`AuthContext`, `ToastContext`)**: Gestión global de la sesión y del sistema de notificaciones (toasts).
- **Custom hook (`useQuestions`)**: Estado y operaciones CRUD del banco de preguntas en el panel de administración.
- **Modales reutilizables (`Modal`, `ConfirmModal`)**: Confirmación de acciones críticas y formulario de alta/edición de preguntas.
- **Fetch API**: Cliente HTTP centralizado con envío automático de cabecera `Authorization: Bearer <token>`.
- **CSS3**: Conserva la identidad visual, paleta de colores y diseño *responsive* del proyecto original.

### **Backend (API REST)**
- **Node.js** + **Express**: Servidor web y enrutamiento RESTful por capas (`routes`, `controllers`, `services`, `dtos`, `middlewares`).
- **MySQL** + **Prisma ORM**: Esquema relacional (`User`, `Question`, `Option`, `Game`, `GameQuestion`), migraciones y script de *seed*.
- **JSON Web Tokens (`jsonwebtoken`)**: Autenticación basada en tokens con expiración.
- **Bcrypt (`bcrypt`)**: Encriptación segura de contraseñas antes de su almacenamiento.
- **Joi (`joi`)**: Validación estricta de esquemas de entrada en peticiones `POST` y `PUT`.
- **Middlewares propios**: autenticación JWT, autorización por rol, validación de body, existencia de recursos (404) y manejo centralizado de errores (incluye errores de Prisma como `P2002` duplicados).

---

## 📁 Estructura del proyecto

```text
desafio-mental/
├── README.md
├── Backend/                          # API REST (Node.js + Express + Prisma)
│   ├── prisma/
│   │   ├── schema.prisma             # Modelos: User, Question, Option, Game, GameQuestion
│   │   ├── migrations/               # Migraciones SQL generadas por Prisma
│   │   └── seed.js                   # Usuario admin + banco inicial de preguntas (4 categorías)
│   ├── src/
│   │   ├── config/prisma.js          # Instancia única de PrismaClient
│   │   ├── controllers/              # Capa HTTP (auth, question, game)
│   │   ├── dtos/                     # Esquemas Joi (auth, question, game)
│   │   ├── middlewares/              # auth, role, validate, exists, error
│   │   ├── routes/                   # Rutas /api/auth, /api/questions, /api/games
│   │   ├── services/                 # Lógica de negocio y acceso a datos con Prisma
│   │   ├── utils/                    # AppError y helpers de JWT
│   │   └── app.js                    # Express, CORS, rutas y manejo global de errores
│   ├── prisma.config.ts
│   ├── .env.example
│   └── package.json
│
└── Frontend/
    └── project_template/             # SPA (React + Vite)
        ├── src/
        │   ├── components/           # Layout, ProtectedRoute (403), StatCard, GameDetailModal
        │   │   ├── admin/            # QuestionFormModal (alta/edición en modal)
        │   │   └── common/           # Modal, ConfirmModal, ToastContainer
        │   ├── context/              # AuthContext, ToastContext
        │   ├── hooks/                # useQuestions (CRUD del banco de preguntas)
        │   ├── pages/                # Login, Registro, Menú, Partida, Resultados, Historial, Ranking, Admin
        │   ├── services/api.js       # Cliente HTTP centralizado
        │   └── App.jsx               # Rutas públicas, privadas y de administrador
        ├── .env.example
        └── package.json
```

---

## 💻 Requisitos previos

Antes de comenzar, asegurarse de tener instalado en el equipo:

- **Node.js** (versión **18.0** o superior recomendada).
- **npm** (gestor de paquetes incluido con Node.js).
- **MySQL 8** (servidor local, con una base de datos vacía creada, p. ej. `desafio_mental`).

---

## ⚙️ Instalación y configuración (paso a paso)

### **1. Configurar el Backend**

1. Abrir una terminal y ubicarse dentro de la carpeta `Backend`:
   ```bash
   cd Backend
   ```
2. Instalar todas las dependencias necesarias:
   ```bash
   npm install
   ```
3. Crear un archivo **`.env`** dentro de `Backend/` copiando `Backend/.env.example` y ajustar la conexión a MySQL:
   ```env
   PORT=3000
   DATABASE_URL="mysql://root:root@localhost:3306/desafio_mental"
   JWT_SECRET=cambiar_por_una_clave_secreta
   JWT_EXPIRES_IN=24h
   FRONTEND_URL=http://localhost:5173
   ```
4. Aplicar las migraciones (crea las tablas y genera el cliente de Prisma):
   ```bash
   npm run prisma:migrate
   ```
5. Cargar los datos iniciales (usuario administrador + banco de preguntas):
   ```bash
   npm run seed
   ```

---

### **2. Configurar el Frontend**

1. Abrir una **segunda terminal** y ubicarse dentro de la carpeta del proyecto React:
   ```bash
   cd Frontend/project_template
   ```
2. Instalar todas las dependencias necesarias:
   ```bash
   npm install
   ```

---

## 🚀 Ejecución de ambos proyectos

Para utilizar la aplicación completa, **ambos servidores deben estar corriendo en simultáneo** en dos terminales separadas:

### **Terminal 1 — Levantar el servidor Backend**
Dentro de `Backend/`:
```bash
npm run dev
```
- El servidor iniciará en **`http://localhost:3000`**.
- Si faltan `DATABASE_URL` o `JWT_SECRET` en el `.env`, el servidor avisa y no inicia.

### **Terminal 2 — Levantar la aplicación Frontend**
Dentro de `Frontend/project_template/`:
```bash
npm run dev
```
- Vite iniciará la aplicación web y mostrará la URL local en consola (habitualmente **`http://localhost:5173`**).
- Abrir esa dirección en el navegador para comenzar a usar **Desafío Mental**.

---

## 🔐 Credenciales de prueba y roles

El sistema contempla **dos tipos de usuarios** con permisos diferenciados tanto en la interfaz como en los endpoints del servidor:

### **1. Usuario Administrador (`ADMIN`)**
Cuenta creada por el script de *seed* (`npm run seed`) para gestionar el banco de preguntas además de poder jugar:
- **Correo electrónico:** `admin@desafiomental.com`
- **Contraseña:** `Admin1234!`

### **2. Usuario Jugador (`USER`)**
- Se crea desde la pantalla pública **Registro** dentro de la aplicación web.
- Por seguridad, todo registro público asigna automáticamente el rol **`USER`**.
- **Protección de acceso (403):** Si un usuario con rol `USER` intenta ingresar manualmente por URL a `/admin/preguntas`, `ProtectedRoute` bloquea la vista y muestra una **pantalla dedicada de Error 403 — Acceso denegado** con opción para volver al inicio. En paralelo, el backend valida el rol mediante middleware y rechaza con estado HTTP **`403 Forbidden`** cualquier petición no autorizada sobre el banco de preguntas.

---

## 🎮 Funcionalidades principales

- **Autenticación, persistencia de sesión y control de acceso:** Registro con validaciones, inicio de sesión con JWT, recuperación automática de sesión al recargar el navegador (`F5`), cierre de sesión, protección de rutas privadas y **pantalla de Error 403** ante intentos de acceso directo a secciones restringidas por rol.
- **Configuración y desarrollo de partidas:**
  - Selección entre **4 categorías** (*Historia y cultura*, *Ciencia y naturaleza*, *Geografía* e *Informática y programación*) y cantidad de preguntas (**5** o **10**).
  - **Temporizador de 15 segundos** por pregunta con validación inmediata en el servidor, bloqueo de opciones tras responder y avance automático.
  - Seguimiento en tiempo real de **puntaje acumulado**, **racha actual** y **mejor racha**.
  - Posibilidad de **abandonar la partida** con confirmación previa, registrando el estado correspondiente.
- **Resultados y estadísticas:** Resumen detallado al finalizar cada ronda y métricas globales del jugador en el menú principal calculadas a partir de sus partidas completadas.
- **Historial con filtros y detalle por pregunta:** Resumen de partidas completadas/abandonadas, filtros combinables por categoría y estado, barra dinámica de porcentaje de aciertos y **modal de detalle** para revisar respuesta por respuesta.
- **Ranking Top 10:** Clasificación general de las 10 mejores partidas completadas, ordenadas por **mayor puntaje**, luego **menor duración** y finalmente **fecha de finalización más antigua**.
- **Panel de Administración (`ADMIN`):** Alta y edición de preguntas en un **modal**, eliminación con **modal de confirmación**, buscador y filtro por categoría. Si la pregunta ya se usó en partidas, se desactiva (borrado lógico) para preservar la integridad del historial.
- **Notificaciones (toasts):** éxito al registrarse, guardar/actualizar/eliminar preguntas y finalizar partidas; error/advertencia ante login fallido, permisos insuficientes, datos inválidos o categorías sin preguntas suficientes.
- **Confirmación al abandonar partida:** modal que advierte que quedará registrada como abandonada y no sumará al ranking.

---

## 🌐 Endpoints de la API REST

Todas las rutas protegidas requieren enviar el token JWT en el header: `Authorization: Bearer <token>`.

| Método | Endpoint | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Público | Registra un nuevo usuario con rol `USER`. |
| `POST` | `/api/auth/login` | Público | Autentica credenciales y devuelve el token JWT. |
| `GET` | `/api/auth/me` | Autenticado | Devuelve los datos del usuario de la sesión activa. |
| `GET` | `/api/questions` | Autenticado | Obtiene preguntas activas (soporta `?category=`). Solo el `ADMIN` recibe la respuesta correcta. |
| `GET` | `/api/questions/categories` | Autenticado | Cantidad de preguntas activas por categoría. |
| `GET` | `/api/questions/:id` | Solo `ADMIN` | Obtiene el detalle de una pregunta por su ID. |
| `POST` | `/api/questions/:id/check` | Autenticado | Valida en el servidor la respuesta elegida (`{ respuestaSeleccionada }`, `null` = tiempo agotado). |
| `POST` | `/api/questions` | Solo `ADMIN` | Crea una nueva pregunta en el banco. |
| `PUT` | `/api/questions/:id` | Solo `ADMIN` | Modifica una pregunta existente. |
| `DELETE` | `/api/questions/:id` | Solo `ADMIN` | Elimina la pregunta (o la desactiva si ya fue usada en partidas). |
| `POST` | `/api/games` | Autenticado | Registra una partida (`completada` o `abandonada`). El cliente envía solo las opciones elegidas; el servidor calcula aciertos, puntaje y rachas. |
| `GET` | `/api/games/history` | Autenticado | Lista el historial del usuario (`?categoria=`, `?estado=`). |
| `GET` | `/api/games/stats` | Autenticado | Calcula las estadísticas globales del jugador. |
| `GET` | `/api/games/ranking` | Autenticado | Devuelve el Top 10 del ranking general. |