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

export default function ModalConfirmacion({
  abierto,
  titulo,
  mensaje,
  textoConfirmar = 'Eliminar columna',
  requiereCheckbox = false,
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

  return (
    <div
      className="modal d-block"
      style={ESTILO_OVERLAY}
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
    >
      <div className="modal-dialog modal-dialog-centered" style={ESTILO_DIALOGO}>
        <div className="modal-content rounded-4 shadow-lg p-3" style={ESTILO_CONTENIDO}>
          <div className="modal-header border-0 pb-1 pt-1 px-2">
            <h2 className="modal-title h5 fw-bold mb-0">{titulo}</h2>
            <button
              type="button"
              className="btn-close"
              aria-label="Cerrar"
              onClick={onCancelar}
              disabled={cargando}
            />
          </div>

          <div className="modal-body py-2 px-2">
            <p className="text-body-secondary small mb-0">
              {mensaje} Esta acción no se puede deshacer.
            </p>

            {requiereCheckbox && (
              <div className="form-check mt-3 mb-0">
                <input
                  id="confirmar-eliminacion-check"
                  type="checkbox"
                  className="form-check-input"
                  checked={confirmadoConCheck}
                  onChange={(e) => setConfirmadoConCheck(e.target.checked)}
                  disabled={cargando}
                />
                <label
                  className="form-check-label small"
                  htmlFor="confirmar-eliminacion-check"
                >
                  Entiendo que esta acción eliminará el contenido asociado.
                </label>
              </div>
            )}
          </div>

          <div className="modal-footer border-0 pt-3 pb-1 px-2 gap-2">
            <button
              type="button"
              className="btn btn-light border rounded-pill px-4 fw-medium"
              onClick={onCancelar}
              disabled={cargando}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="btn btn-danger rounded-pill px-4 fw-semibold"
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