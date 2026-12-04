// src/components/tareas/ModalDetalleTarea.jsx
import Boton from '../common/Boton';
import FechaBadge from './FechaBadge';

export default function ModalDetalleTarea({
  tarea,
  nombreColumna = '',
  onCerrar,
  onEditar,
}) {
  if (!tarea) return null;

  const titulo = tarea.titulo || tarea.nombre || 'Tarea sin título';
  const descripcion = tarea.descripcion || 'Sin descripción adicional.';
  const rubro = tarea.rubro || tarea.categoria;
  const fechaRaw = tarea.fechaVencimiento || tarea.fecha;

  return (
    <div
      className="modal d-block bg-dark bg-opacity-50"
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
          <div className="modal-header">
            <h2 className="modal-title h5 mb-0">{titulo}</h2>
            <button
              type="button"
              className="btn-close"
              aria-label="Cerrar"
              onClick={onCerrar}
            />
          </div>

          <div className="modal-body">
            <div className="d-flex flex-wrap gap-2 mb-3">
              {rubro && <span className="badge badge-planify">{rubro}</span>}
              <FechaBadge fecha={fechaRaw} nombreColumna={nombreColumna} />
              {nombreColumna && (
                <span className="badge text-bg-secondary">Columna: {nombreColumna}</span>
              )}
            </div>

            {fechaRaw && (
              <p className="small text-body-secondary mb-2">
                <strong>Fecha:</strong> {new Date(fechaRaw).toLocaleDateString()}
              </p>
            )}

            <p className="mb-0 task-description">{descripcion}</p>
          </div>

          <div className="modal-footer">
            {onEditar && (
              <Boton
                texto="Editar"
                variante="soft-planify"
                onClick={() => {
                  onCerrar();
                  onEditar(tarea);
                }}
              />
            )}
            <Boton texto="Cerrar" variante="planify" onClick={onCerrar} />
          </div>
        </div>
      </div>
    </div>
  );
}