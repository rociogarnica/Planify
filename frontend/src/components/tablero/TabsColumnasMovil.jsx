export default function TabsColumnasMovil({
  columnas = [],
  columnaActivaId,
  onSeleccionarColumna,
}) {
  if (!columnas.length) return null;

  return (
    <nav
      className="d-flex d-md-none gap-2 overflow-x-auto pb-2 mb-3"
      aria-label="Selector de columnas en móvil"
    >
      {columnas.map((col) => {
        const id = col._id || col.id;
        const activa = id === columnaActivaId;
        return (
          <button
            key={id}
            type="button"
            className={
              activa
                ? 'btn btn-planify rounded-pill px-3 py-1 fw-bold text-nowrap btn-sm'
                : 'btn bg-columna text-secondary-emphasis rounded-pill px-3 py-1 fw-bold text-nowrap btn-sm border-0'
            }
            onClick={() => onSeleccionarColumna(id)}
          >
            {col.nombre || col.titulo || 'Columna'}
          </button>
        );
      })}
    </nav>
  );
}
