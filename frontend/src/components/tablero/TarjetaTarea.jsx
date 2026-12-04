import FechaBadge from '../tareas/FechaBadge';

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

export default function TarjetaTarea({
  tarea,
  puedeMoverIzquierda = false,
  puedeMoverDerecha = false,
  onVerDetalle,
  onEditar,
  onEliminar,
  onMover,
}) {
  const titulo = tarea.titulo || tarea.nombre || 'Tarea sin título';
  const etiqueta = tarea.etiqueta || tarea.rubro || tarea.categoria || '';
  const fechaRaw = tarea.fechaLimite || tarea.fechaVencimiento || tarea.fecha;
  const prioridad = typeof tarea.prioridad === 'string' ? tarea.prioridad.trim() : '';
  const tieneDescripcion = Boolean(
    typeof tarea.descripcion === 'string' && tarea.descripcion.trim()
  );

  function handleCardClick(e) {
    if (e.target.closest('button, a')) return;
    onVerDetalle?.(tarea);
  }

  return (
    <div
      className="card border-0 rounded-4 shadow-sm p-3 d-flex flex-column gap-2"
      role="button"
      onClick={handleCardClick}
    >
      {etiqueta && (
        <span className="badge rounded-pill align-self-start px-3 py-2 badge-planify">
          {etiqueta}
        </span>
      )}

      <h3 className="fs-6 fw-bold m-0 mt-1">{titulo}</h3>

      <div className="d-flex align-items-center gap-2 flex-wrap">
        <FechaBadge fecha={fechaRaw} />

        {prioridad && (
          <span className={`badge rounded-pill ${obtenerClasePrioridad(prioridad)}`}>
            {obtenerTextoPrioridad(prioridad)}
          </span>
        )}

        {tieneDescripcion && (
          <i
            className="bi bi-text-left text-secondary fs-6"
            title="Tiene descripción"
            aria-label="Tiene descripción"
          />
        )}
      </div>

      <div className="d-flex align-items-center gap-2 mt-1">
        <button
          type="button"
          className="btn btn-soft-planify rounded-pill px-3 py-1 fw-semibold btn-sm"
          onClick={() => onEditar?.(tarea)}
        >
          Editar
        </button>
        <button
          type="button"
          className="btn bg-danger-subtle text-danger-emphasis rounded-pill px-3 py-1 fw-semibold btn-sm border-0"
          onClick={() => onEliminar?.(tarea)}
        >
          Eliminar
        </button>
      </div>

      <div className="d-flex align-items-center justify-content-between mt-1">
        {puedeMoverIzquierda ? (
          <button
            type="button"
            className="btn btn-soft-planify rounded-circle btn-circle-sm d-inline-flex align-items-center justify-content-center fw-bold fs-5 p-0"
            title="Mover a la columna anterior"
            aria-label="Mover a la columna anterior"
            onClick={() => onMover?.(tarea, -1)}
          >
            &#8249;
          </button>
        ) : (
          <span />
        )}

        {puedeMoverDerecha ? (
          <button
            type="button"
            className="btn btn-soft-planify rounded-circle btn-circle-sm d-inline-flex align-items-center justify-content-center fw-bold fs-5 p-0"
            title="Mover a la columna siguiente"
            aria-label="Mover a la columna siguiente"
            onClick={() => onMover?.(tarea, 1)}
          >
            &#8250;
          </button>
        ) : (
          <span />
        )}
      </div>
    </div>
  );
}
