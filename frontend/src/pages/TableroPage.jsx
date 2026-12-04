import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../services/api';
import Boton from '../components/common/Boton';
import ModalConfirmacion from '../components/common/ModalConfirmacion';
import Columna from '../components/tablero/Columna';
import TabsColumnasMovil from '../components/tablero/TabsColumnasMovil';
import ModalColumna from '../components/tablero/ModalColumna';
import ModalFormTarea from '../components/tareas/ModalFormTarea';
import ModalDetalleTarea from '../components/tareas/ModalDetalleTarea';

const FONDOS_POR_TIPO = {
  casamiento: '/img/casamiento.jpg',
  boda: '/img/casamiento.jpg',
  cumpleanos: '/img/cumpleanos.jpg',
  egreso: '/img/egreso.jpg',
  graduacion: '/img/egreso.jpg',
};

const TIPOS_SIN_IMAGEN = ['sin-imagen', 'otro'];

function obtenerId(item) {
  return item?._id || item?.id;
}

function normalizarTexto(valor = '') {
  return String(valor)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function obtenerFondoTablero(tablero) {
  if (!tablero) return '';
  if (tablero.imagen) return tablero.imagen;

  const tipo = normalizarTexto(tablero.tipoEvento || '');
  if (TIPOS_SIN_IMAGEN.includes(tipo)) return '';
  if (FONDOS_POR_TIPO[tipo]) return FONDOS_POR_TIPO[tipo];

  const texto = normalizarTexto(`${tipo} ${tablero.nombre || tablero.titulo || ''}`);
  if (texto.includes('casamiento') || texto.includes('boda')) return '/img/casamiento.jpg';
  if (texto.includes('cumple')) return '/img/cumpleanos.jpg';
  if (texto.includes('egreso') || texto.includes('graduacion')) return '/img/egreso.jpg';

  return '';
}

export default function TableroPage() {
  const { id: tableroId } = useParams();

  const [tablero, setTablero] = useState(null);
  const [columnas, setColumnas] = useState([]);
  const [tareas, setTareas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [columnaMovilId, setColumnaMovilId] = useState('');

  const [modalColumnaAbierto, setModalColumnaAbierto] = useState(false);
  const [columnaEditando, setColumnaEditando] = useState(null);
  const [guardandoColumna, setGuardandoColumna] = useState(false);
  const [columnaAEliminar, setColumnaAEliminar] = useState(null);
  const [eliminandoColumna, setEliminandoColumna] = useState(false);

  const [modalTareaAbierto, setModalTareaAbierto] = useState(false);
  const [columnaDestinoTarea, setColumnaDestinoTarea] = useState(null);
  const [tareaEditando, setTareaEditando] = useState(null);
  const [guardandoTarea, setGuardandoTarea] = useState(false);
  const [tareaDetalle, setTareaDetalle] = useState(null);
  const [tareaAEliminar, setTareaAEliminar] = useState(null);
  const [eliminandoTarea, setEliminandoTarea] = useState(false);

  const cargarDatosTablero = useCallback(async () => {
    setCargando(true);
    setError('');

    try {
      const [dataTablero, dataColumnas] = await Promise.all([
        apiFetch(`/tableros/${tableroId}`),
        apiFetch(`/tableros/${tableroId}/columnas`),
      ]);

      const tab = dataTablero.tablero || dataTablero;
      const cols = Array.isArray(dataColumnas)
        ? dataColumnas
        : dataColumnas.columnas || [];

      const tareasExtraidas = [];
      for (const col of cols) {
        const colId = obtenerId(col);
        if (Array.isArray(col.tareas)) {
          for (const t of col.tareas) {
            tareasExtraidas.push({
              ...t,
              columnaId: t.columnaId || t.columna || colId,
            });
          }
        }
      }

      setTablero(tab);
      setColumnas(cols);
      setTareas(tareasExtraidas);
      if (cols.length > 0) {
        setColumnaMovilId((prev) => prev || obtenerId(cols[0]));
      }
    } catch (err) {
      setError(err.message || 'No se pudo cargar el tablero.');
    } finally {
      setCargando(false);
    }
  }, [tableroId]);

  useEffect(() => {
    cargarDatosTablero();
  }, [cargarDatosTablero]);

  function abrirNuevaColumna() {
    setColumnaEditando(null);
    setModalColumnaAbierto(true);
  }

  function abrirEditarColumna(columna) {
    setColumnaEditando(columna);
    setModalColumnaAbierto(true);
  }

  function cerrarModalColumna() {
    if (guardandoColumna) return;
    setModalColumnaAbierto(false);
    setColumnaEditando(null);
  }

  async function handleGuardarColumna(datos) {
    setGuardandoColumna(true);
    setError('');

    try {
      if (columnaEditando) {
        const colId = obtenerId(columnaEditando);
        const res = await apiFetch(`/columnas/${colId}`, {
          method: 'PUT',
          body: JSON.stringify(datos),
        });
        const actualizada = res.columna || res;
        setColumnas((prev) =>
          prev.map((c) => (obtenerId(c) === colId ? { ...c, ...actualizada } : c))
        );
      } else {
        const res = await apiFetch('/columnas', {
          method: 'POST',
          body: JSON.stringify({ ...datos, tableroId, tablero: tableroId }),
        });
        const nueva = res.columna || res;
        setColumnas((prev) => {
          const siguiente = [...prev, nueva];
          if (!columnaMovilId) setColumnaMovilId(obtenerId(nueva));
          return siguiente;
        });
      }

      setModalColumnaAbierto(false);
      setColumnaEditando(null);
    } catch (err) {
      setError(err.message || 'No se pudo guardar la columna.');
    } finally {
      setGuardandoColumna(false);
    }
  }

  async function handleConfirmarEliminarColumna() {
    if (!columnaAEliminar) return;
    const colId = obtenerId(columnaAEliminar);
    setEliminandoColumna(true);
    setError('');

    try {
      await apiFetch(`/columnas/${colId}`, { method: 'DELETE' });
      setColumnas((prev) => prev.filter((c) => obtenerId(c) !== colId));
      setTareas((prev) =>
        prev.filter((t) => (t.columnaId || t.columna) !== colId)
      );
      setColumnaAEliminar(null);
    } catch (err) {
      setError(err.message || 'No se pudo eliminar la columna.');
    } finally {
      setEliminandoColumna(false);
    }
  }

  function abrirNuevaTarea(columna) {
    setTareaEditando(null);
    setColumnaDestinoTarea(columna);
    setModalTareaAbierto(true);
  }

  function abrirEditarTarea(tarea) {
    setTareaEditando(tarea);
    setColumnaDestinoTarea(null);
    setModalTareaAbierto(true);
  }

  function cerrarModalTarea() {
    if (guardandoTarea) return;
    setModalTareaAbierto(false);
    setTareaEditando(null);
    setColumnaDestinoTarea(null);
  }

  async function handleGuardarTarea(datos) {
    setGuardandoTarea(true);
    setError('');

    try {
      if (tareaEditando) {
        const tareaId = obtenerId(tareaEditando);
        const res = await apiFetch(`/tareas/${tareaId}`, {
          method: 'PUT',
          body: JSON.stringify(datos),
        });
        const actualizada = res.tarea || res;
        setTareas((prev) =>
          prev.map((t) => (obtenerId(t) === tareaId ? { ...t, ...actualizada } : t))
        );
      } else {
        const colId = obtenerId(columnaDestinoTarea);
        const res = await apiFetch('/tareas', {
          method: 'POST',
          body: JSON.stringify({
            ...datos,
            columnaId: colId,
            columna: colId,
            tableroId,
          }),
        });
        const creada = res.tarea || res;
        setTareas((prev) => [
          ...prev,
          { ...creada, columnaId: creada.columnaId || creada.columna || colId },
        ]);
      }

      setModalTareaAbierto(false);
      setTareaEditando(null);
      setColumnaDestinoTarea(null);
    } catch (err) {
      setError(err.message || 'No se pudo guardar la tarea.');
    } finally {
      setGuardandoTarea(false);
    }
  }

  async function handleMoverTarea(tarea, direccion) {
    const colActualId = tarea.columnaId || tarea.columna;
    const indiceActual = columnas.findIndex((c) => obtenerId(c) === colActualId);
    const indiceDestino = indiceActual + direccion;
    if (indiceActual === -1 || indiceDestino < 0 || indiceDestino >= columnas.length) {
      return;
    }

    const columnaDestino = columnas[indiceDestino];
    const destinoId = obtenerId(columnaDestino);
    const tareaId = obtenerId(tarea);
    setError('');

    try {
      await apiFetch(`/tareas/${tareaId}/mover`, {
        method: 'PATCH',
        body: JSON.stringify({ columnaId: destinoId, columna: destinoId }),
      });

      setTareas((prev) =>
        prev.map((t) =>
          obtenerId(t) === tareaId ? { ...t, columnaId: destinoId, columna: destinoId } : t
        )
      );
    } catch (err) {
      setError(err.message || 'No se pudo mover la tarea.');
    }
  }

  async function handleConfirmarEliminarTarea() {
    if (!tareaAEliminar) return;
    const tareaId = obtenerId(tareaAEliminar);
    setEliminandoTarea(true);
    setError('');

    try {
      await apiFetch(`/tareas/${tareaId}`, { method: 'DELETE' });
      setTareas((prev) => prev.filter((t) => obtenerId(t) !== tareaId));
      setTareaAEliminar(null);
    } catch (err) {
      setError(err.message || 'No se pudo eliminar la tarea.');
    } finally {
      setEliminandoTarea(false);
    }
  }

  function obtenerNombreColumnaDetalle() {
    if (!tareaDetalle) return '';
    const colId = tareaDetalle.columnaId || tareaDetalle.columna;
    const encontrada = columnas.find((c) => obtenerId(c) === colId);
    return encontrada ? encontrada.nombre || encontrada.titulo || '' : '';
  }

  if (cargando) {
    return (
      <div className="container py-4">
        <p className="text-body-secondary">Cargando tablero...</p>
      </div>
    );
  }

  const imagenFondo = obtenerFondoTablero(tablero);
  const estiloWorkspace = imagenFondo
    ? {
        backgroundImage: `linear-gradient(var(--planify-board-overlay), var(--planify-board-overlay)), url("${imagenFondo}")`,
      }
    : undefined;

  return (
    <div className="tablero-workspace min-vh-100 py-4" style={estiloWorkspace}>
      <div className="container">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div className="d-flex flex-wrap align-items-center gap-3">
            <Link
              to="/"
              className="btn btn-light border rounded-pill px-3 fw-medium"
            >
              &larr; Volver a inicio
            </Link>
            <h1 className="h3 fw-bold mb-0">
              {tablero?.nombre || tablero?.titulo || 'Tablero'}
            </h1>
          </div>

          <Boton
            texto="+ Columna"
            variante="planify"
            className="rounded-pill px-4 fw-semibold"
            onClick={abrirNuevaColumna}
          />
        </div>

        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        <TabsColumnasMovil
          columnas={columnas}
          columnaActivaId={columnaMovilId}
          onSeleccionarColumna={setColumnaMovilId}
        />

        {columnas.length === 0 ? (
          <p className="text-body-secondary">
            Este tablero todavía no tiene columnas. Creá la primera con &quot;+ Columna&quot;.
          </p>
        ) : (
          <div className="row g-4 align-items-start">
            {columnas.map((col, idx) => {
              const colId = obtenerId(col);
              const tareasColumna = tareas.filter(
                (t) => (t.columnaId || t.columna) === colId
              );
              const ocultarEnMovil = columnaMovilId && colId !== columnaMovilId;

              return (
                <div
                  key={colId}
                  className={`col-12 col-md-4 ${ocultarEnMovil ? 'd-none d-md-block' : ''}`}
                >
                  <Columna
                    columna={col}
                    tareas={tareasColumna}
                    indiceColumna={idx}
                    totalColumnas={columnas.length}
                    onNuevaTarea={abrirNuevaTarea}
                    onEditarColumna={abrirEditarColumna}
                    onEliminarColumna={setColumnaAEliminar}
                    onVerDetalleTarea={setTareaDetalle}
                    onEditarTarea={abrirEditarTarea}
                    onEliminarTarea={setTareaAEliminar}
                    onMoverTarea={handleMoverTarea}
                  />
                </div>
              );
            })}
          </div>
        )}

        <ModalColumna
          abierto={modalColumnaAbierto}
          columnaInicial={columnaEditando}
          guardando={guardandoColumna}
          onGuardar={handleGuardarColumna}
          onCerrar={cerrarModalColumna}
        />

        <ModalFormTarea
          abierto={modalTareaAbierto}
          tareaInicial={tareaEditando}
          guardando={guardandoTarea}
          onGuardar={handleGuardarTarea}
          onCerrar={cerrarModalTarea}
        />

        <ModalDetalleTarea
          tarea={tareaDetalle}
          nombreColumna={obtenerNombreColumnaDetalle()}
          onCerrar={() => setTareaDetalle(null)}
          onEditar={abrirEditarTarea}
        />

        <ModalConfirmacion
          abierto={Boolean(columnaAEliminar)}
          titulo={`¿Eliminar la columna «${
            columnaAEliminar?.nombre || columnaAEliminar?.titulo || ''
          }»?`}
          mensaje={
            tareas.filter(
              (t) =>
                (t.columnaId || t.columna) ===
                (columnaAEliminar?._id || columnaAEliminar?.id)
            ).length === 0
              ? 'Esta columna no tiene tareas.'
              : `Esta columna tiene ${
                  tareas.filter(
                    (t) =>
                      (t.columnaId || t.columna) ===
                      (columnaAEliminar?._id || columnaAEliminar?.id)
                  ).length
                } tarea(s).`
          }
          textoConfirmar="Eliminar columna"
          requiereCheckbox
          cargando={eliminandoColumna}
          onConfirmar={handleConfirmarEliminarColumna}
          onCancelar={() => !eliminandoColumna && setColumnaAEliminar(null)}
        />

        <ModalConfirmacion
          abierto={Boolean(tareaAEliminar)}
          titulo="Eliminar tarea"
          mensaje={`¿Seguro que querés eliminar la tarea "${
            tareaAEliminar?.titulo || tareaAEliminar?.nombre || ''
          }"?`}
          cargando={eliminandoTarea}
          onConfirmar={handleConfirmarEliminarTarea}
          onCancelar={() => !eliminandoTarea && setTareaAEliminar(null)}
        />
      </div>
    </div>
  );
}