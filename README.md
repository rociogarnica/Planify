# Planify

Aplicación web para organizar eventos mediante tableros, columnas y tareas. Proyecto grupal para Mediapila.

## Funcionalidades

- Crear y organizar tableros para distintos eventos.
- Gestionar tareas en columnas, con prioridad y fecha límite.
- Iniciar sesión para acceder a los tableros.
- Buscar contenido y usar el modo noche.

## Tecnologías

- **Frontend:** React, Vite, HTML, CSS, JavaScript y Bootstrap.
- **Backend:** JWT, Node.js y Express.
- **Base de datos:** MongoDB con Mongoose.

## Requisitos

- Node.js y npm.
- Una instancia de MongoDB local o en la nube.

## Configuración y ejecución

### 1. Configurar el backend

Desde la carpeta raíz del proyecto, instala las dependencias:

```bash
cd back
npm install
```

Edita el nombre del archivo .env.example por .env

Inicia el servidor desde `back`:

```bash
node server.js
```

La API estará disponible en `http://localhost:4000`.

### 2. Abrir el frontend

> **Nota:** Para que la aplicación funcione correctamente, asegurate de tener el servidor del backend encendido (corriendo en `http://localhost:4000`).

Abra una nueva terminal en la raíz del proyecto e ingresá a la carpeta del frontend:

```bash
cd frontend
```
Instala las dependencias necesarias:

```bash
npm install
```
Inicia el servidor de desarrollo con VITE:

```bash
npm run dev
```
Para visualizar el proyecto, abra su navegador e ingrese la dirección que muestra la terminal.

El frontend se conecta a la API en `http://localhost:4000`.

## Datos de demostración

Para cargar tableros, tareas y un usuario de prueba, ejecuta desde la carpeta `back`:

```bash
node seed.js
```

Luego puedes iniciar sesión con:

- **Email:** `admin@planify.com`
- **Contraseña:** `admin1234`

## Estructura del proyecto

```text
back/
  config/       Conexión a MongoDB
  controllers/  Lógica de las rutas
  middlewares/  Autenticación
  models/       Modelos de datos
  routes/       Rutas de la API
  seed.js       Datos de demostración
  server.js     Inicio del servidor
frontend/
  src/
  ├── App.jsx                        Rutas (React Router) y protección de sesión
  ├── services/
  │   └── api.js                     Funciones fetch centralizadas (http://localhost:4000/api)
  ├── utils/
  │   └── fechas.js                  ObtenerEstadoFecha(fechaStr, nombreColumna)
  ├── pages/
  │   ├── LoginPage.jsx              Inicio de sesión único
  │   ├── InicioPage.jsx             Grilla de tableros y destacados
  │   ├── TableroPage.jsx            Espacio interno del evento
  │   └── ResultadosPage.jsx         Resultados del buscador global
  └── components/
      ├── common/                    Compartidos por toda la app
      │   ├── Boton.jsx              Botón único (props: texto, variante, onClick, disabled)
      │   ├── Navbar.jsx             Logo Planify, buscador global y Cerrar sesión
      │   └── ModalConfirmacion.jsx  Modal confirmación de eliminación.
      ├── tableros/
      │   ├── TarjetaTablero.jsx     Card de evento (nombre, fondo, contador de tareas)
      │   └── ModalTablero.jsx       Crear o renombrar tablero
      ├── tablero/
      │   ├── Columna.jsx            Encabezado editable, botón + Crear tarea y lista
      │   ├── TarjetaTarea.jsx       Rubro, título, FechaBadge, ícono ≡, Editar/Eliminar y < >
      │   ├── TabsColumnasMovil.jsx  Pestañas de columnas para vista celular
      │   └── ModalColumna.jsx       Crear o renombrar columna
      └── tareas/
          ├── FechaBadge.jsx         Etiqueta visual (Vencida, Hoy, Mañana, Pronto, Listo)
          ├── ModalFormTarea.jsx     Crear o editar tarea completa
          └── ModalDetalleTarea.jsx  Vista de solo lectura de la tarea
```
