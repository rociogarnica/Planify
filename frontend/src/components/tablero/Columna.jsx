import TarjetaTarea from './TarjetaTarea';

export default function Columna({
  columna,
  tareas = [],
  indiceColumna = 0,
  totalColumnas = 1,
  onNuevaTarea,
  onEditarColumna,
  onEliminarColumna,
  onVerDetalleTarea,
  onEditarTarea,
  onEliminarTarea,
  onMoverTarea,
}) {
  const nombre = columna.nombre || columna.titulo || 'Columna';

  return (
    <div className="card bg-columna border-0 rounded-4 p-3 shadow-sm">
      <h2 className="h5 fw-bold mb-2">{nombre}</h2>

      <div className="d-flex gap-2 mb-3">
        <button
          type="button"
          className="btn btn-soft-planify rounded-pill px-3 btn-sm fw-medium"
          onClick={() => onEditarColumna?.(columna)}
        >
          Renombrar
        </button>
        <button
          type="button"
          className="btn btn-sm rounded-pill px-3 fw-medium"
          style={{
            backgroundColor: 'var(--planify-priority-high-bg)',
            color: 'var(--planify-priority-high-text)',
          }}
          onClick={() => onEliminarColumna?.(columna)}
        >
          Eliminar
        </button>
      </div>

      <button
        type="button"
        className="btn btn-planify rounded-pill w-100 py-2 fw-semibold mb-3"
        onClick={() => onNuevaTarea?.(columna)}
      >
        + Crear tarea
      </button>

      {tareas.length === 0 ? (
        <div className="card border bg-body rounded-3 py-3 px-2 text-center">
          <span className="text-body-secondary small">Sin tareas en esta columna</span>
        </div>
      ) : (
        <div className="d-flex flex-column gap-2">
          {tareas.map((tarea) => (
            <TarjetaTarea
              key={tarea._id || tarea.id}
              tarea={tarea}
              nombreColumna={nombre}
              puedeMoverIzquierda={indiceColumna > 0}
              puedeMoverDerecha={indiceColumna < totalColumnas - 1}
              onVerDetalle={onVerDetalleTarea}
              onEditar={onEditarTarea}
              onEliminar={onEliminarTarea}
              onMover={onMoverTarea}
            />
          ))}
        </div>
      )}
    </div>
  );
}