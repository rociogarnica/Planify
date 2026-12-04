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
        setTableros((prev) => [nuevoItem, ...prev]);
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

  if (cargando) {
    return (
      <div className="container py-4">
        <p className="text-body-secondary">Cargando tableros...</p>
      </div>
    );
  }

  const destacados = tableros.filter((t) => Boolean(t.destacado));

  return (
    <div className="container py-4">
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {destacados.length > 0 && (
        <section className="mb-5">
          <h2 className="h4 fw-bold mb-3">Tableros destacados</h2>
          <div className="row g-3">
            {destacados.map((tablero) => (
              <div key={obtenerId(tablero)} className="col-12 col-sm-6 col-md-4">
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

      <section>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="h4 fw-bold mb-0">Mis tableros</h2>
          <Boton
            texto="Crear tablero"
            variante="planify"
            className="rounded-pill px-4 fw-semibold"
            onClick={abrirCrear}
          />
        </div>

        {tableros.length === 0 ? (
          <p className="text-body-secondary">Todavía no hay tableros creados.</p>
        ) : (
          <div className="row g-3">
            {tableros.map((tablero) => (
              <div key={obtenerId(tablero)} className="col-12 col-sm-6 col-md-4">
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
      </section>

      <ModalTablero
        abierto={modalTableroAbierto}
        tableroInicial={tableroEditando}
        guardando={guardandoTablero}
        onGuardar={handleGuardarTablero}
        onCerrar={cerrarModalTablero}
      />

      <ModalConfirmacion
        abierto={Boolean(tableroAEliminar)}
        titulo="Eliminar tablero"
        mensaje={`¿Seguro que querés eliminar el tablero "${
          tableroAEliminar?.nombre || tableroAEliminar?.titulo || ''
        }"?`}
        cargando={eliminandoTablero}
        onConfirmar={handleConfirmarEliminar}
        onCancelar={() => !eliminandoTablero && setTableroAEliminar(null)}
      />
    </div>
  );
}