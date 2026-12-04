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
    <div className="bg-columna rounded-4 p-3 d-flex flex-column gap-3">
      <div className="d-none d-md-flex flex-column gap-2">
        <h2 className="fs-5 fw-bold m-0">{nombre}</h2>
        <div className="d-flex align-items-center gap-2 flex-wrap">
          <button
            type="button"
            className="btn btn-soft-planify rounded-pill px-3 py-1 fw-semibold btn-sm"
            onClick={() => onEditarColumna?.(columna)}
          >
            Renombrar
          </button>
          <button
            type="button"
            className="btn bg-danger-subtle text-danger-emphasis rounded-pill px-3 py-1 fw-semibold btn-sm border-0"
            onClick={() => onEliminarColumna?.(columna)}
          >
            Eliminar
          </button>
        </div>
        <button
          type="button"
          className="btn btn-planify rounded-pill py-2 fw-semibold w-100 mt-1"
          onClick={() => onNuevaTarea?.(columna)}
        >
          + Crear tarea
        </button>
      </div>

      <div className="d-flex flex-column gap-3">
        {tareas.length === 0 ? (
          <div className="bg-white bg-opacity-50 border border-secondary-subtle rounded-4 p-3 text-center text-secondary small">
            Sin tareas en esta columna
          </div>
        ) : (
          tareas.map((tarea) => (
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
          ))
        )}
      </div>
    </div>
  );
}
