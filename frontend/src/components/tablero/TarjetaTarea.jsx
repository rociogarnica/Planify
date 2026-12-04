import FechaBadge from '../tareas/FechaBadge';

function formatearFechaCorta(valor) {
  if (!valor) return '';
  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return '';
  return fecha.toLocaleDateString('es-AR');
}

export default function TarjetaTarea({
  tarea,
  nombreColumna = '',
  puedeMoverIzquierda = false,
  puedeMoverDerecha = false,
  onVerDetalle,
  onEditar,
  onEliminar,
  onMover,
}) {
  const titulo = tarea.titulo || tarea.nombre || 'Tarea sin título';
  const rubro = tarea.rubro || tarea.categoria;
  const fechaRaw = tarea.fechaVencimiento || tarea.fecha;
  const fechaTexto = formatearFechaCorta(fechaRaw);
  const prioridad = tarea.prioridad;
  const tieneDescripcion = Boolean(tarea.descripcion && tarea.descripcion.trim());

  return (
    <div className="card border-0 shadow-sm rounded-3">
      <div className="card-body p-3">
        {rubro && (
          <div className="mb-1">
            <span className="badge badge-planify rounded-2 px-2 py-1 fw-medium">
              {rubro}
            </span>
          </div>
        )}

        <button
          type="button"
          className="btn btn-link p-0 text-start text-dark text-decoration-none fw-bold d-block mb-2"
          onClick={() => onVerDetalle?.(tarea)}
        >
          {titulo}
        </button>

        <div className="d-flex flex-wrap align-items-center gap-2 mb-2 small">
          {fechaTexto && (
            <span className="fw-semibold text-body-secondary">{fechaTexto}</span>
          )}
          {prioridad ? (
            <span className="badge badge-prioridad-media rounded-2 px-2 py-1">
              {prioridad}
            </span>
          ) : (
            <FechaBadge fecha={fechaRaw} nombreColumna={nombreColumna} />
          )}
          {tieneDescripcion && (
            <button
              type="button"
              className="btn btn-link btn-sm p-0 text-body-secondary"
              title="Ver detalle de la tarea"
              aria-label="Ver detalle de la tarea"
              onClick={() => onVerDetalle?.(tarea)}
            >
              <i className="bi bi-text-left" />
            </button>
          )}
        </div>

        <div className="d-flex gap-2 mb-2">
          <button
            type="button"
            className="btn btn-soft-planify rounded-pill px-3 btn-sm fw-medium"
            onClick={() => onEditar?.(tarea)}
          >
            Editar
          </button>
          <button
            type="button"
            className="btn btn-sm rounded-pill px-3 fw-medium"
            style={{
              backgroundColor: 'var(--planify-priority-high-bg)',
              color: 'var(--planify-priority-high-text)',
            }}
            onClick={() => onEliminar?.(tarea)}
          >
            Eliminar
          </button>
        </div>

        <div className="d-flex gap-1">
          {puedeMoverIzquierda && (
            <button
              type="button"
              className="btn btn-soft-planify btn-sm rounded-3 px-2 py-0"
              title="Mover a columna anterior"
              aria-label="Mover a columna anterior"
              onClick={() => onMover?.(tarea, -1)}
            >
              &lt;
            </button>
          )}
          {puedeMoverDerecha && (
            <button
              type="button"
              className="btn btn-soft-planify btn-sm rounded-3 px-2 py-0"
              title="Mover a columna siguiente"
              aria-label="Mover a columna siguiente"
              onClick={() => onMover?.(tarea, 1)}
            >
              &gt;
            </button>
          )}
        </div>
      </div>
    </div>
  );
}