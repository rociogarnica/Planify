import { useEffect, useState } from 'react';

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
      className="modal fade show d-block"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content rounded-4 border-0 shadow p-2 p-md-3">
          <div className="modal-header border-0 pb-1">
            <h2 className="modal-title fs-4 fw-bold">
              {esEdicion ? 'Renombrar columna' : 'Agregar columna'}
            </h2>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              {error && (
                <div className="alert alert-danger rounded-4 mb-3" role="alert">
                  {error}
                </div>
              )}

              <label htmlFor="input-columna-titulo" className="form-label fw-semibold">
                Título de la columna
              </label>
              <input
                id="input-columna-titulo"
                type="text"
                className="form-control rounded-pill px-3 py-2"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ej.: En revisión"
                disabled={guardando}
                autoFocus
                required
              />
            </div>

            <div className="modal-footer border-0 pt-0 d-flex flex-column gap-2">
              <button
                type="button"
                className="btn btn-soft-planify rounded-pill px-4 py-2 fw-semibold w-100 m-0"
                onClick={onCerrar}
                disabled={guardando}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn btn-planify rounded-pill px-4 py-2 fw-semibold w-100 m-0"
                disabled={guardando}
              >
                {guardando ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
