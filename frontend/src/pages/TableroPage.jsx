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

const IMAGENES_TABLERO = {
  casamiento: '/img/casamiento.jpg',
  cumpleanos: '/img/cumpleanos.jpg',
  egreso: '/img/egreso.jpg',
};

const CAPA_FONDO_TABLERO =
  'linear-gradient(var(--planify-board-overlay), var(--planify-board-overlay))';

function obtenerId(item) {
  return item?._id || item?.id;
}

function normalizarTexto(valor = '') {
  return String(valor)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function obtenerEstiloFondoTablero(tablero) {
  const base = { minHeight: 'calc(100vh - 4.5rem)' };
  if (!tablero) return base;

  const fondo = String(tablero.color || '').trim();
  if (fondo) {
    if (typeof CSS !== 'undefined' && CSS.supports && CSS.supports('color', fondo)) {
      return {
        ...base,
        backgroundColor: fondo,
        backgroundImage: CAPA_FONDO_TABLERO,
      };
    }

    if (fondo.startsWith('url(')) {
      return {
        ...base,
        backgroundImage: `${CAPA_FONDO_TABLERO}, ${fondo}`,
      };
    }

    const nombreImagen = fondo.split(/[\\/]/).pop().toLowerCase();
    const nombreBase = normalizarTexto(nombreImagen).replace(/\.[^.]+$/, '');
    const rutaImagen =
      IMAGENES_TABLERO[nombreBase] ||
      (/^(https?:\/\/|\/|\.\/|\.\.\/|img\/)/i.test(fondo)
        ? fondo.startsWith('img/')
          ? `/${fondo}`
          : fondo
        : null) ||
      (/\.(jpg|jpeg|png|svg|webp)$/i.test(nombreImagen) ? `/img/${nombreImagen}` : null);

    if (rutaImagen) {
      return {
        ...base,
        backgroundImage: `${CAPA_FONDO_TABLERO}, url("${rutaImagen}")`,
      };
    }
  }

  if (tablero.imagen) {
    return {
      ...base,
      backgroundImage: `${CAPA_FONDO_TABLERO}, url("${tablero.imagen}")`,
    };
  }

  const tipo = normalizarTexto(tablero.tipoEvento || '');
  if (IMAGENES_TABLERO[tipo]) {
    return {
      ...base,
      backgroundImage: `${CAPA_FONDO_TABLERO}, url("${IMAGENES_TABLERO[tipo]}")`,
    };
  }

  return base;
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

  useEffect(() => {
    document.title = 'Planify - Tablero Interno';
  }, []);

  const cargarDatosTablero = useCallback(async () => {
    setCargando(true);
    setError('');

    try {
      const [dataTablero, dataColumnas] = await Promise.all([
        apiFetch(`/tableros/${tableroId}`),
        apiFetch(`/tableros/${tableroId}/columnas`),
      ]);

      const tab = dataTablero.tablero || dataTablero;
      const colsRaw = Array.isArray(dataColumnas)
        ? dataColumnas
        : dataColumnas.columnas || [];
      const cols = [...colsRaw].sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0));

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
        setColumnaMovilId((prev) => {
          const existe = cols.some((c) => obtenerId(c) === prev);
          return existe ? prev : obtenerId(cols[0]);
        });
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
        setColumnas((prev) => [...prev, nueva]);
        setColumnaMovilId(obtenerId(nueva));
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
      setColumnas((prev) => {
        const restantes = prev.filter((c) => obtenerId(c) !== colId);
        if (columnaMovilId === colId) {
          setColumnaMovilId(restantes.length > 0 ? obtenerId(restantes[0]) : '');
        }
        return restantes;
      });
      setTareas((prev) => prev.filter((t) => (t.columnaId || t.columna) !== colId));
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
      const res = await apiFetch(`/tareas/${tareaId}/mover`, {
        method: 'PATCH',
        body: JSON.stringify({ columnaId: destinoId, columna: destinoId }),
      });
      const actualizada = res.tarea || res;

      setTareas((prev) =>
        prev.map((t) =>
          obtenerId(t) === tareaId
            ? { ...t, ...actualizada, columnaId: destinoId, columna: destinoId }
            : t
        )
      );
      setColumnaMovilId(destinoId);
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

  const columnaActivaMovil =
    columnas.find((c) => obtenerId(c) === columnaMovilId) || columnas[0] || null;

  const tareasColumnaAEliminar = columnaAEliminar
    ? tareas.filter(
        (t) => (t.columnaId || t.columna) === obtenerId(columnaAEliminar)
      )
    : [];

  const nombreColumnaAEliminar =
    columnaAEliminar?.nombre || columnaAEliminar?.titulo || '';

  const tituloEliminarColumna =
    tareasColumnaAEliminar.length > 0
      ? `La columna «${nombreColumnaAEliminar}» tiene tareas`
      : `¿Eliminar la columna «${nombreColumnaAEliminar}»?`;

  const mensajeEliminarColumna =
    tareasColumnaAEliminar.length === 0
      ? 'Esta columna no tiene tareas. Esta acción no se puede deshacer.'
      : tareasColumnaAEliminar.length === 1
        ? `Si la eliminás, se borrará también su tarea «${tareasColumnaAEliminar[0].titulo || tareasColumnaAEliminar[0].nombre || ''}». Esta acción no se puede deshacer.`
        : `Si la eliminás, se borrarán también sus ${tareasColumnaAEliminar.length} tareas (${tareasColumnaAEliminar
            .map((t) => `«${t.titulo || t.nombre || ''}»`)
            .join(', ')}). Esta acción no se puede deshacer.`;

  const estiloWorkspace = obtenerEstiloFondoTablero(tablero);

  if (cargando) {
    return (
      <main
        className="tablero-workspace flex-grow-1 py-3 py-md-4 px-3 px-md-4"
        style={{ minHeight: 'calc(100vh - 4.5rem)' }}
      >
        <div className="container-fluid">
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Cargando...</span>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main
      id="tablero-main"
      className="tablero-workspace flex-grow-1 py-3 py-md-4 px-3 px-md-4"
      style={estiloWorkspace}
    >
      <div className="container-fluid">
        <section className="tablero-heading d-flex align-items-center justify-content-between flex-wrap gap-3 mb-3 mb-md-4">
          <div className="d-flex align-items-center gap-3">
            <Link
              to="/"
              className="btn btn-soft-planify rounded-pill px-3 py-2 fw-semibold d-none d-md-inline-flex align-items-center gap-2"
            >
              <span>&larr;</span> Volver a inicio
            </Link>
            <h1 className="fs-2 fw-bold m-0 text-dark">
              {tablero?.nombre || tablero?.titulo || 'Evento'}
            </h1>
          </div>

          <Boton
            texto="+ Columna"
            variante="planify"
            className="rounded-pill px-4 py-2 fw-semibold d-none d-md-inline-block"
            onClick={abrirNuevaColumna}
          />
        </section>

        {error && (
          <div className="alert alert-danger rounded-4" role="alert">
            {error}
          </div>
        )}

        <TabsColumnasMovil
          columnas={columnas}
          columnaActivaId={columnaMovilId}
          onSeleccionarColumna={setColumnaMovilId}
        />

        <section
          className="row flex-md-nowrap overflow-x-auto g-3 pb-2 align-items-start"
          aria-label="Columnas del tablero"
        >
          {columnas.map((col, idx) => {
            const colId = obtenerId(col);
            const tareasColumna = tareas.filter(
              (t) => (t.columnaId || t.columna) === colId
            );
            const esActivaEnMovil = colId === (columnaActivaMovil ? obtenerId(columnaActivaMovil) : '');

            return (
              <article
                key={colId}
                className={`col-12 col-md-6 col-lg-3 ${
                  esActivaEnMovil ? 'd-block' : 'd-none d-md-block'
                }`}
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
              </article>
            );
          })}
        </section>

        <section className="d-flex d-md-none flex-column gap-2 mt-3">
          {columnaActivaMovil && (
            <>
              <button
                type="button"
                className="btn btn-planify rounded-pill py-2 fw-semibold w-100"
                onClick={() => abrirNuevaTarea(columnaActivaMovil)}
              >
                + Crear tarea
              </button>
              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-soft-planify rounded-pill py-2 fw-semibold flex-fill"
                  onClick={() => abrirEditarColumna(columnaActivaMovil)}
                >
                  Renombrar
                </button>
                <button
                  type="button"
                  className="btn btn-danger rounded-pill py-2 fw-semibold flex-fill"
                  onClick={() => setColumnaAEliminar(columnaActivaMovil)}
                >
                  Eliminar columna
                </button>
              </div>
            </>
          )}
          <button
            type="button"
            className="btn btn-soft-planify rounded-pill py-2 fw-semibold w-100"
            onClick={abrirNuevaColumna}
          >
            + Columna
          </button>
        </section>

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
        />

        <ModalConfirmacion
          abierto={Boolean(columnaAEliminar)}
          titulo={tituloEliminarColumna}
          mensaje={mensajeEliminarColumna}
          textoConfirmar={
            tareasColumnaAEliminar.length > 0
              ? 'Eliminar columna y tareas'
              : 'Eliminar columna'
          }
          requiereCheckbox={tareasColumnaAEliminar.length > 0}
          textoCheckbox="Entiendo que se borrarán las tareas"
          cargando={eliminandoColumna}
          onConfirmar={handleConfirmarEliminarColumna}
          onCancelar={() => !eliminandoColumna && setColumnaAEliminar(null)}
        />

        <ModalConfirmacion
          abierto={Boolean(tareaAEliminar)}
          titulo={`¿Eliminar la tarea «${
            tareaAEliminar?.titulo || tareaAEliminar?.nombre || ''
          }»?`}
          mensaje="Esta acción no se puede deshacer."
          textoConfirmar="Eliminar tarea"
          cargando={eliminandoTarea}
          onConfirmar={handleConfirmarEliminarTarea}
          onCancelar={() => !eliminandoTarea && setTareaAEliminar(null)}
        />
      </div>
    </main>
  );
}
