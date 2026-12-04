export default function TabsColumnasMovil({
  columnas = [],
  columnaActivaId,
  onSeleccionarColumna,
}) {
  if (!columnas.length) return null;

  return (
    <div className="d-md-none mb-3">
      <div className="nav nav-pills flex-nowrap overflow-auto gap-2 pb-1">
        {columnas.map((col) => {
          const id = col._id || col.id;
          const activa = id === columnaActivaId;
          return (
            <button
              key={id}
              type="button"
              className={`btn text-nowrap py-1 px-3 ${activa ? 'btn-planify' : 'btn-soft-planify'}`}
              onClick={() => onSeleccionarColumna(id)}
            >
              {col.nombre || col.titulo || 'Columna'}
            </button>
          );
        })}
      </div>
    </div>
  );
}