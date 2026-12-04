function obtenerClasePrioridad(prioridad) {
  const normalizada = String(prioridad || '').trim().toLowerCase();
  if (normalizada === 'alta' || normalizada === 'prioridad alta') return 'badge-prioridad-alta';
  if (normalizada === 'media' || normalizada === 'prioridad media') return 'badge-prioridad-media';
  if (normalizada === 'baja' || normalizada === 'prioridad baja') return 'badge-prioridad-baja';
  return 'badge-prioridad-otra';
}

function obtenerTextoPrioridad(prioridad) {
  const valor = String(prioridad || '').trim();
  if (!valor) return '';
  if (valor.toLowerCase().startsWith('prioridad ')) return valor;
  return `Prioridad ${valor}`;
}

function formatearFechaLimite(fechaISO) {
  if (!fechaISO) return 'Sin fecha límite';
  const fecha = new Date(fechaISO);
  if (Number.isNaN(fecha.getTime())) return 'Sin fecha límite';
  return fecha.toLocaleDateString('es-AR');
}

export default function ModalDetalleTarea({
  tarea,
  nombreColumna = '',
  onCerrar,
}) {
  if (!tarea) return null;

  const titulo = tarea.titulo || tarea.nombre || 'Sin título';
  const descripcion =
    typeof tarea.descripcion === 'string' && tarea.descripcion.trim()
      ? tarea.descripcion.trim()
      : 'Sin descripción.';
  const etiqueta = tarea.etiqueta || tarea.rubro || tarea.categoria || 'Sin etiqueta';
  const fechaRaw = tarea.fechaLimite || tarea.fechaVencimiento || tarea.fecha;
  const prioridad = typeof tarea.prioridad === 'string' ? tarea.prioridad.trim() : '';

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
            <div>
              <span className="text-secondary small d-block mb-1">Detalle de la tarea</span>
              <h2 className="modal-title fs-4 fw-bold m-0">{titulo}</h2>
            </div>
            <button
              type="button"
              className="btn-close"
              aria-label="Cerrar"
              onClick={onCerrar}
            />
          </div>

          <div className="modal-body d-flex flex-column gap-3">
            <p className="task-description text-primary mb-0">{descripcion}</p>

            <div className="d-flex flex-column gap-2 pt-2 border-top">
              <div className="d-flex justify-content-between align-items-center py-1">
                <span className="text-secondary fw-semibold">Fecha límite</span>
                <span>{formatearFechaLimite(fechaRaw)}</span>
              </div>
              <div className="d-flex justify-content-between align-items-center py-1">
                <span className="text-secondary fw-semibold">Prioridad</span>
                <span>
                  {prioridad ? (
                    <span className={`badge rounded-pill ${obtenerClasePrioridad(prioridad)}`}>
                      {obtenerTextoPrioridad(prioridad)}
                    </span>
                  ) : (
                    'Sin prioridad'
                  )}
                </span>
              </div>
              <div className="d-flex justify-content-between align-items-center py-1">
                <span className="text-secondary fw-semibold">Etiqueta</span>
                <span>{etiqueta}</span>
              </div>
              <div className="d-flex justify-content-between align-items-center py-1">
                <span className="text-secondary fw-semibold">Estado</span>
                <span className="fw-bold">{nombreColumna || 'Sin estado'}</span>
              </div>
            </div>
          </div>

          <div className="modal-footer border-0 pt-0">
            <button
              type="button"
              className="btn btn-soft-planify rounded-pill px-4 py-2 fw-semibold w-100 m-0"
              onClick={onCerrar}
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
