import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function obtenerImagenEvento(tablero) {
  const tipo = (tablero.tipoEvento || '').toLowerCase();
  if (tipo === 'sin-imagen' || tipo === 'otro') return '';
  if (tablero.imagen) return tablero.imagen;

  const texto = `${tipo} ${tablero.nombre || tablero.titulo || ''}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (texto.includes('casamiento') || texto.includes('boda')) return '/img/casamiento.jpg';
  if (texto.includes('cumple')) return '/img/cumpleanos.jpg';
  if (texto.includes('egreso') || texto.includes('graduacion')) return '/img/egreso.jpg';
  return '';
}

export default function TarjetaTablero({
  tablero,
  totalTareas = 0,
  onToggleDestacado,
  onEditar,
  onEliminar,
}) {
  const navigate = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false);

  const id = tablero._id || tablero.id;
  const nombre = tablero.nombre || tablero.titulo || 'Sin título';
  const esDestacado = Boolean(tablero.destacado);
  const imagen = obtenerImagenEvento(tablero);
  const fondoFallback = tablero.colorFondo || 'var(--planify-primary)';

  function abrirTablero() {
    navigate(`/tablero/${id}`);
  }

  return (
    <div
      className="card h-100 border-0 shadow-sm rounded-4 overflow-hidden position-relative"
      style={{ cursor: 'pointer' }}
      onClick={abrirTablero}
    >
      {/* Portada superior */}
      <div
        className="position-relative w-100"
        style={{
          height: '165px',
          backgroundColor: fondoFallback,
        }}
      >
        {imagen && (
          <img
            src={imagen}
            alt={nombre}
            className="w-100 h-100 object-fit-cover d-block"
          />
        )}

        {/* Botón de 3 puntos */}
        <div
          className="position-absolute top-0 end-0 m-2"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="btn btn-light btn-sm rounded-circle btn-circle-sm d-flex align-items-center justify-content-center shadow-sm border-0"
            aria-label="Opciones del tablero"
            onClick={() => setMenuAbierto((prev) => !prev)}
          >
            <i className="bi bi-three-dots" />
          </button>

          {menuAbierto && (
            <div
              className="dropdown-menu dropdown-menu-end show shadow border-0 rounded-3 py-2 mt-1"
              style={{ position: 'absolute', right: 0, minWidth: '185px', zIndex: 20 }}
            >
              {onEditar && (
                <button
                  type="button"
                  className="dropdown-item py-2"
                  onClick={() => {
                    setMenuAbierto(false);
                    onEditar(tablero);
                  }}
                >
                  Editar
                </button>
              )}
              {onToggleDestacado && (
                <button
                  type="button"
                  className="dropdown-item py-2"
                  onClick={() => {
                    setMenuAbierto(false);
                    onToggleDestacado(tablero);
                  }}
                >
                  {esDestacado ? 'Quitar de destacados' : 'Destacar'}
                </button>
              )}
              {onEliminar && (
                <>
                  <hr className="dropdown-divider my-1" />
                  <button
                    type="button"
                    className="dropdown-item text-danger py-2"
                    onClick={() => {
                      setMenuAbierto(false);
                      onEliminar(tablero);
                    }}
                  >
                    Eliminar
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Cuerpo inferior */}
      <div className="card-body p-3">
        <h3 className="h6 fw-bold mb-1">{nombre}</h3>
        <p className="text-body-secondary small mb-0">
          {totalTareas} {totalTareas === 1 ? 'tarea' : 'tareas'}
        </p>

        {esDestacado && (
          <div className="mt-2">
            <span className="badge badge-planify rounded-pill px-2 py-1">
              <i className="bi bi-star-fill text-warning me-1" />
              Destacado
            </span>
          </div>
        )}
      </div>
    </div>
  );
}