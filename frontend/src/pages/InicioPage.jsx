import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../services/api';
import Boton from '../components/common/Boton';
import ModalConfirmacion from '../components/common/ModalConfirmacion';
import TarjetaTablero from '../components/tableros/TarjetaTablero';
import ModalTablero from '../components/tableros/ModalTablero';

function obtenerId(item) {
  return item?._id || item?.id;
}

export default function InicioPage() {
  const [tableros, setTableros] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [modalTableroAbierto, setModalTableroAbierto] = useState(false);
  const [tableroEditando, setTableroEditando] = useState(null);
  const [guardandoTablero, setGuardandoTablero] = useState(false);
  const [tableroAEliminar, setTableroAEliminar] = useState(null);
  const [eliminandoTablero, setEliminandoTablero] = useState(false);

  useEffect(() => {
    document.title = 'Planify | Inicio';
  }, []);

  const cargarTableros = useCallback(async () => {
    setCargando(true);
    setError('');

    try {
      const data = await apiFetch('/tableros');
      const lista = Array.isArray(data) ? data : data.tableros || [];
      setTableros(lista);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los tableros.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargarTableros();
  }, [cargarTableros]);

  function abrirCrear() {
    setTableroEditando(null);
    setModalTableroAbierto(true);
  }

  function abrirEditar(tablero) {
    setTableroEditando(tablero);
    setModalTableroAbierto(true);
  }

  function cerrarModalTablero() {
    if (guardandoTablero) return;
    setModalTableroAbierto(false);
    setTableroEditando(null);
  }

  async function handleGuardarTablero(datosFormulario) {
    setGuardandoTablero(true);
    setError('');

    try {
      if (tableroEditando) {
        const id = obtenerId(tableroEditando);
        const actualizado = await apiFetch(`/tableros/${id}`, {
          method: 'PUT',
          body: JSON.stringify(datosFormulario),
        });
        const itemActualizado = actualizado.tablero || actualizado;
        setTableros((prev) =>
          prev.map((t) => (obtenerId(t) === id ? { ...t, ...itemActualizado } : t))
        );
      } else {
        const creado = await apiFetch('/tableros', {
          method: 'POST',
          body: JSON.stringify(datosFormulario),
        });
        const nuevoItem = creado.tablero || creado;
        setTableros((prev) => [{ cantidadTareas: 0, ...nuevoItem }, ...prev]);
      }

      setModalTableroAbierto(false);
      setTableroEditando(null);
    } catch (err) {
      setError(err.message || 'No se pudo guardar el tablero.');
    } finally {
      setGuardandoTablero(false);
    }
  }

  async function handleToggleDestacado(tablero) {
    const id = obtenerId(tablero);
    const nuevoEstado = !Boolean(tablero.destacado);
    setError('');

    try {
      const actualizado = await apiFetch(`/tableros/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ destacado: nuevoEstado }),
      });
      const itemActualizado = actualizado.tablero || actualizado;
      setTableros((prev) =>
        prev.map((t) =>
          obtenerId(t) === id ? { ...t, ...itemActualizado, destacado: nuevoEstado } : t
        )
      );
    } catch (err) {
      setError(err.message || 'No se pudo actualizar el estado destacado.');
    }
  }

  async function handleConfirmarEliminar() {
    if (!tableroAEliminar) return;
    const id = obtenerId(tableroAEliminar);
    setEliminandoTablero(true);
    setError('');

    try {
      await apiFetch(`/tableros/${id}`, {
        method: 'DELETE',
      });
      setTableros((prev) => prev.filter((t) => obtenerId(t) !== id));
      setTableroAEliminar(null);
    } catch (err) {
      setError(err.message || 'No se pudo eliminar el tablero.');
    } finally {
      setEliminandoTablero(false);
    }
  }

  const destacados = tableros.filter((t) => Boolean(t.destacado));

  return (
    <main className="container py-4">
      {!cargando && destacados.length > 0 && (
        <section className="mb-4">
          <h2 className="h4 fw-bold mb-3">Tableros destacados</h2>
          <div className="row g-3">
            {destacados.map((tablero) => (
              <div key={obtenerId(tablero)} className="col-12 col-md-6 col-lg-4">
                <TarjetaTablero
                  tablero={tablero}
                  totalTareas={tablero.totalTareas ?? tablero.cantidadTareas ?? 0}
                  onToggleDestacado={handleToggleDestacado}
                  onEditar={abrirEditar}
                  onEliminar={setTableroAEliminar}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h3 fw-bold mb-0">Mis tableros</h1>
        <Boton
          texto="Crear tablero"
          variante="primary"
          className="rounded-pill px-4"
          onClick={abrirCrear}
        />
      </div>

      {error && (
        <div className="alert alert-danger rounded-4" role="alert">
          {error}
        </div>
      )}

      {cargando ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
        </div>
      ) : tableros.length === 0 ? (
        <p className="text-center text-secondary py-5">
          Todavía no tenés tableros. Creá el primero con «Crear tablero».
        </p>
      ) : (
        <div className="row g-3">
          {tableros.map((tablero) => (
            <div key={obtenerId(tablero)} className="col-12 col-md-6 col-lg-4">
              <TarjetaTablero
                tablero={tablero}
                totalTareas={tablero.totalTareas ?? tablero.cantidadTareas ?? 0}
                onToggleDestacado={handleToggleDestacado}
                onEditar={abrirEditar}
                onEliminar={setTableroAEliminar}
              />
            </div>
          ))}
        </div>
      )}

      <ModalTablero
        abierto={modalTableroAbierto}
        tableroInicial={tableroEditando}
        guardando={guardandoTablero}
        onGuardar={handleGuardarTablero}
        onCerrar={cerrarModalTablero}
      />

      <ModalConfirmacion
        abierto={Boolean(tableroAEliminar)}
        variante="tablero"
        titulo="Eliminar tablero"
        mensaje={
          <>
            ¿Seguro que querés eliminar{' '}
            <strong>{tableroAEliminar?.nombre || tableroAEliminar?.titulo || ''}</strong>?
          </>
        }
        submensaje="Se borrarán también sus columnas y sus tareas. Esta acción no se puede deshacer."
        textoConfirmar="Eliminar tablero"
        cargando={eliminandoTablero}
        onConfirmar={handleConfirmarEliminar}
        onCancelar={() => !eliminandoTablero && setTableroAEliminar(null)}
      />
    </main>
  );
}
