import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

const COLOR_DEFECTO_TABLERO = '#4f46e5';
const IMAGENES_PREDETERMINADAS = {
  casamiento: '/img/casamiento.jpg',
  cumpleanos: '/img/cumpleanos.jpg',
  egreso: '/img/egreso.jpg',
};

function normalizarTexto(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function obtenerImagenPorValor(valor) {
  if (!valor || typeof valor !== 'string') return null;
  const nombreBase = normalizarTexto(valor).replace(/\.[^.]+$/, '');
  if (!nombreBase || nombreBase === 'sin_imagen' || nombreBase === 'sin-imagen' || nombreBase === 'ninguna' || nombreBase === 'otro') {
    return null;
  }
  return IMAGENES_PREDETERMINADAS[nombreBase] || null;
}

function obtenerImagenEvento(tablero) {
  if (tablero.color) {
    const porColor = obtenerImagenPorValor(tablero.color);
    if (porColor) return porColor;
    if (tablero.color.trim().startsWith('#')) return null;
  }

  const tipo = normalizarTexto(tablero.tipoEvento || '');
  if (tipo === 'sin-imagen' || tipo === 'sin_imagen' || tipo === 'otro') return null;
  if (IMAGENES_PREDETERMINADAS[tipo]) return IMAGENES_PREDETERMINADAS[tipo];
  if (tablero.imagen) return tablero.imagen;

  return null;
}

function obtenerColorTablero(tablero) {
  if (typeof tablero?.color === 'string' && tablero.color.trim().startsWith('#')) {
    return tablero.color.trim();
  }
  if (typeof tablero?.colorFondo === 'string' && tablero.colorFondo.trim().startsWith('#')) {
    return tablero.colorFondo.trim();
  }
  return COLOR_DEFECTO_TABLERO;
}

export default function TarjetaTablero({
  tablero,
  totalTareas = 0,
  onToggleDestacado,
  onEditar,
  onEliminar,
}) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuAbierto) return;

    function handleClickAfuera(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuAbierto(false);
      }
    }

    document.addEventListener('mousedown', handleClickAfuera);
    return () => document.removeEventListener('mousedown', handleClickAfuera);
  }, [menuAbierto]);

  const id = tablero._id || tablero.id;
  const nombre = tablero.nombre || tablero.titulo || 'Sin título';
  const esDestacado = Boolean(tablero.destacado);
  const imagen = obtenerImagenEvento(tablero);
  const colorTablero = obtenerColorTablero(tablero);

  return (
    <div className="card h-100 border-0 rounded-4 shadow-sm overflow-hidden position-relative">
      <div
        className="ratio ratio-21x9 rounded-top-4 overflow-hidden"
        style={{ backgroundColor: colorTablero }}
      >
        {imagen && <img src={imagen} alt="" className="object-fit-cover" />}
      </div>

      <div
        ref={menuRef}
        className="dropdown position-absolute top-0 end-0 m-2 z-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="btn btn-light btn-sm rounded-circle"
          aria-expanded={menuAbierto}
          aria-label={`Opciones de ${nombre}`}
          onClick={() => setMenuAbierto((prev) => !prev)}
        >
          <i className="bi bi-three-dots" />
        </button>

        {menuAbierto && (
          <ul
            className="dropdown-menu dropdown-menu-end show border-0 shadow rounded-4"
            style={{ position: 'absolute', top: '100%', right: 0, marginTop: '0.25rem' }}
          >
            {onEditar && (
              <li>
                <button
                  type="button"
                  className="dropdown-item"
                  onClick={() => {
                    setMenuAbierto(false);
                    onEditar(tablero);
                  }}
                >
                  Editar
                </button>
              </li>
            )}
            {onToggleDestacado && (
              <li>
                <button
                  type="button"
                  className="dropdown-item"
                  onClick={() => {
                    setMenuAbierto(false);
                    onToggleDestacado(tablero);
                  }}
                >
                  {esDestacado ? 'Quitar de destacados' : 'Marcar como destacado'}
                </button>
              </li>
            )}
            {onEliminar && (
              <>
                <li>
                  <hr className="dropdown-divider" />
                </li>
                <li>
                  <button
                    type="button"
                    className="dropdown-item text-danger"
                    onClick={() => {
                      setMenuAbierto(false);
                      onEliminar(tablero);
                    }}
                  >
                    Eliminar
                  </button>
                </li>
              </>
            )}
          </ul>
        )}
      </div>

      <div className="card-body">
        <h3 className="h5 card-title mb-1">
          <Link
            to={`/tablero/${id}`}
            className="stretched-link text-decoration-none text-reset"
          >
            {nombre}
          </Link>
        </h3>
        <p className="text-secondary mb-2">
          {totalTareas === 1 ? '1 tarea' : `${totalTareas} tareas`}
        </p>

        {esDestacado && (
          <span className="badge rounded-pill badge-planify px-2 py-1">
            <i className="bi bi-star-fill text-warning me-1" />
            Destacado
          </span>
        )}
      </div>
    </div>
  );
}
