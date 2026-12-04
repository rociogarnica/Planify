import { useEffect, useState } from 'react';

const ESTILO_OVERLAY = {
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
};

export default function ModalConfirmacion({
  abierto,
  titulo,
  mensaje,
  submensaje = '',
  textoConfirmar = 'Eliminar',
  requiereCheckbox = false,
  textoCheckbox = 'Entiendo que se borrarán las tareas',
  variante = 'tablero-interno',
  cargando = false,
  onConfirmar,
  onCancelar,
}) {
  const [confirmadoConCheck, setConfirmadoConCheck] = useState(false);

  useEffect(() => {
    if (abierto) {
      setConfirmadoConCheck(false);
    }
  }, [abierto]);

  if (!abierto) return null;

  const deshabilitarConfirmar = cargando || (requiereCheckbox && !confirmadoConCheck);

  if (variante === 'tablero') {
    return (
      <div
        className="modal fade show d-block"
        style={ESTILO_OVERLAY}
        tabIndex="-1"
        role="dialog"
        aria-modal="true"
      >
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content border-0 rounded-4">
            <div className="modal-header border-0 pb-0">
              <h2 className="modal-title h5 fw-bold">{titulo}</h2>
              <button
                type="button"
                className="btn-close"
                aria-label="Cerrar"
                onClick={onCancelar}
                disabled={cargando}
              />
            </div>

            <div className="modal-body">
              <p>{mensaje}</p>
              {submensaje && <p className="text-secondary mb-0">{submensaje}</p>}
            </div>

            <div className="modal-footer border-0 pt-0">
              <button
                type="button"
                className="btn btn-light rounded-pill px-4"
                onClick={onCancelar}
                disabled={cargando}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn-danger rounded-pill px-4"
                onClick={onConfirmar}
                disabled={deshabilitarConfirmar}
              >
                {cargando ? 'Eliminando...' : textoConfirmar}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="modal fade show d-block"
      style={ESTILO_OVERLAY}
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content rounded-4 border-0 shadow p-2 p-md-3">
          <div className="modal-body">
            <h2 className="fs-4 fw-bold mb-2">{titulo}</h2>
            <p className="text-secondary mb-3">{mensaje}</p>

            {requiereCheckbox && (
              <div className="form-check d-flex align-items-center gap-2 mb-4">
                <input
                  id="confirmar-eliminacion-check"
                  type="checkbox"
                  className="form-check-input m-0"
                  checked={confirmadoConCheck}
                  onChange={(e) => setConfirmadoConCheck(e.target.checked)}
                  disabled={cargando}
                />
                <label
                  className="form-check-label text-dark"
                  htmlFor="confirmar-eliminacion-check"
                >
                  {textoCheckbox}
                </label>
              </div>
            )}

            <div className="d-flex flex-column flex-md-row justify-content-end gap-2">
              <button
                type="button"
                className="btn btn-soft-planify rounded-pill px-4 py-2 fw-semibold order-2 order-md-1"
                onClick={onCancelar}
                disabled={cargando}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn btn-danger rounded-pill px-4 py-2 fw-semibold order-1 order-md-2"
                onClick={onConfirmar}
                disabled={deshabilitarConfirmar}
              >
                {cargando ? 'Eliminando...' : textoConfirmar}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
