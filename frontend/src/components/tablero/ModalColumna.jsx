import { useEffect, useState } from 'react';

const ESTILO_OVERLAY = {
  backgroundColor: 'rgba(15, 23, 42, 0.45)',
};

const ESTILO_DIALOGO = {
  maxWidth: '480px',
};

const ESTILO_CONTENIDO = {
  border: 'none',
};

export default function ModalColumna({
  abierto,
  columnaInicial = null,
  guardando = false,
  onGuardar,
  onCerrar,
}) {
  const [titulo, setTitulo] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!abierto) return;
    setError('');
    setTitulo(
      columnaInicial ? columnaInicial.nombre || columnaInicial.titulo || '' : ''
    );
  }, [abierto, columnaInicial]);

  function handleSubmit(e) {
    e.preventDefault();
    const limpio = titulo.trim();
    if (!limpio) {
      setError('Ingresá un título para la columna.');
      return;
    }

    onGuardar({
      nombre: limpio,
      titulo: limpio,
    });
  }

  if (!abierto) return null;

  const esEdicion = Boolean(columnaInicial);

  return (
    <div
      className="modal d-block"
      style={ESTILO_OVERLAY}
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
    >
      <div className="modal-dialog modal-dialog-centered" style={ESTILO_DIALOGO}>
        <div
          className="modal-content rounded-4 shadow-lg p-3"
          style={ESTILO_CONTENIDO}
        >
          <form onSubmit={handleSubmit}>
            <div className="modal-header border-0 pb-2 pt-2 px-3">
              <h2 className="modal-title h4 fw-bold mb-0">
                {esEdicion ? 'Renombrar columna' : 'Agregar columna'}
              </h2>
            </div>

            <div className="modal-body py-2 px-3">
              {error && (
                <div className="alert alert-danger py-2 small" role="alert">
                  {error}
                </div>
              )}

              <div className="mb-4">
                <label
                  htmlFor="titulo-columna"
                  className="form-label small fw-semibold mb-2"
                >
                  Título de la columna
                </label>
                <input
                  id="titulo-columna"
                  type="text"
                  className="form-control rounded-pill px-3 py-2"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Ej.: En revisión"
                  disabled={guardando}
                  autoFocus
                />
              </div>

              <div className="d-flex flex-column gap-2 pt-1">
                <button
                  type="button"
                  className="btn btn-soft-planify rounded-pill w-100 py-2 fw-semibold"
                  onClick={onCerrar}
                  disabled={guardando}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn btn-planify rounded-pill w-100 py-2 fw-semibold"
                  disabled={guardando}
                >
                  {guardando ? 'Guardando...' : 'Guardar'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}