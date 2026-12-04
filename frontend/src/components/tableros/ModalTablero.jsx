import { useEffect, useState } from 'react';

const OPCIONES_EVENTO = [
  { valor: 'casamiento', etiqueta: 'Casamiento', imagen: '/img/casamiento.jpg' },
  { valor: 'cumpleanos', etiqueta: 'Cumpleaños', imagen: '/img/cumpleanos.jpg' },
  { valor: 'egreso', etiqueta: 'Egreso', imagen: '/img/egreso.jpg' },
  { valor: 'otro', etiqueta: 'Otro', imagen: '' },
];

const OPCION_SIN_IMAGEN = {
  valor: 'sin-imagen',
  etiqueta: 'Sin imagen (color por defecto)',
  imagen: '',
};

function normalizarTipoInicial(tablero) {
  if (!tablero) return 'casamiento';
  const tipo = (tablero.tipoEvento || '').toLowerCase();
  if (['casamiento', 'cumpleanos', 'egreso', 'otro', 'sin-imagen'].includes(tipo)) {
    return tipo;
  }
  if (tablero.imagen?.includes('casamiento')) return 'casamiento';
  if (tablero.imagen?.includes('cumple')) return 'cumpleanos';
  if (tablero.imagen?.includes('egreso')) return 'egreso';
  return 'sin-imagen';
}

function obtenerImagenPorTipo(tipo) {
  const encontrada = OPCIONES_EVENTO.find((op) => op.valor === tipo);
  return encontrada ? encontrada.imagen : '';
}

export default function ModalTablero({
  abierto,
  tableroInicial = null,
  guardando = false,
  onGuardar,
  onCerrar,
}) {
  const [nombre, setNombre] = useState('');
  const [tipoEvento, setTipoEvento] = useState('casamiento');
  const [destacado, setDestacado] = useState(false);
  const [tocoTipo, setTocoTipo] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!abierto) return;
    setError('');
    setTocoTipo(false);
    if (tableroInicial) {
      setNombre(tableroInicial.nombre || tableroInicial.titulo || '');
      setTipoEvento(normalizarTipoInicial(tableroInicial));
      setDestacado(Boolean(tableroInicial.destacado));
    } else {
      setNombre('');
      setTipoEvento('casamiento');
      setDestacado(false);
    }
  }, [abierto, tableroInicial]);

  if (!abierto) return null;

  const esEdicion = Boolean(tableroInicial);
  const mostrarPreview = esEdicion || tocoTipo || nombre.trim().length > 0;
  const imagenPreview = obtenerImagenPorTipo(tipoEvento);

  function handleSeleccionarTipo(nuevoTipo) {
    setTipoEvento(nuevoTipo);
    setTocoTipo(true);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const limpio = nombre.trim();
    if (!limpio) {
      setError('Ingresá un nombre para el tablero.');
      return;
    }

    const payload = {
      nombre: limpio,
      tipoEvento,
      imagen: imagenPreview,
      colorFondo: imagenPreview ? '' : '#5b4cf5',
    };

    if (!esEdicion) {
      payload.destacado = destacado;
    }

    onGuardar(payload);
  }

  return (
    <div
      className="modal d-block"
      style={{ backgroundColor: 'rgba(15, 23, 42, 0.45)' }}
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
    >
      <div className="modal-dialog modal-dialog-centered" style={{ maxWidth: '500px' }}>
        <div
          className="modal-content rounded-4 shadow-lg p-3"
          style={{ border: 'none' }}
        >
          <form onSubmit={handleSubmit}>
            <div className="modal-header border-0 pb-2 pt-1 px-2">
              <h2 className="modal-title h5 fw-bold mb-0">
                {esEdicion ? 'Editar tablero' : 'Crear tablero'}
              </h2>
              <button
                type="button"
                className="btn-close"
                aria-label="Cerrar"
                onClick={onCerrar}
                disabled={guardando}
              />
            </div>

            <div className="modal-body py-2 px-2">
              {error && (
                <div className="alert alert-danger py-2 small" role="alert">
                  {error}
                </div>
              )}

              <div className="mb-3">
                <label htmlFor="nombre-tablero" className="form-label small fw-semibold mb-1">
                  Nombre del tablero
                </label>
                <input
                  id="nombre-tablero"
                  type="text"
                  className="form-control rounded-pill px-3 py-2"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  disabled={guardando}
                  autoFocus
                />
              </div>

              <div className="mb-3">
                <span className="form-label small fw-semibold d-block mb-2">
                  Tipo de evento
                </span>

                <div className="d-flex flex-wrap gap-3 mb-2">
                  {OPCIONES_EVENTO.map((opcion) => (
                    <div key={opcion.valor} className="form-check mb-0">
                      <input
                        id={`tipo-${opcion.valor}`}
                        type="radio"
                        name="tipoEvento"
                        className="form-check-input"
                        value={opcion.valor}
                        checked={tipoEvento === opcion.valor}
                        onChange={(e) => handleSeleccionarTipo(e.target.value)}
                        disabled={guardando}
                      />
                      <label
                        className="form-check-label small"
                        htmlFor={`tipo-${opcion.valor}`}
                      >
                        {opcion.etiqueta}
                      </label>
                    </div>
                  ))}
                </div>

                <div className="form-check mb-0">
                  <input
                    id={`tipo-${OPCION_SIN_IMAGEN.valor}`}
                    type="radio"
                    name="tipoEvento"
                    className="form-check-input"
                    value={OPCION_SIN_IMAGEN.valor}
                    checked={tipoEvento === OPCION_SIN_IMAGEN.valor}
                    onChange={(e) => handleSeleccionarTipo(e.target.value)}
                    disabled={guardando}
                  />
                  <label
                    className="form-check-label small"
                    htmlFor={`tipo-${OPCION_SIN_IMAGEN.valor}`}
                  >
                    {OPCION_SIN_IMAGEN.etiqueta}
                  </label>
                </div>
              </div>

              <div
                className={`rounded-4 overflow-hidden w-100 ${mostrarPreview ? '' : 'border bg-body-tertiary'}`}
                style={{
                  height: '180px',
                  backgroundColor: mostrarPreview ? 'var(--planify-primary)' : undefined,
                }}
              >
                {mostrarPreview && imagenPreview && (
                  <img
                    src={imagenPreview}
                    alt={nombre || 'Vista previa del evento'}
                    className="w-100 h-100 object-fit-cover d-block"
                  />
                )}
              </div>

              {!esEdicion && (
                <div className="form-check mt-3 mb-0">
                  <input
                    id="tablero-destacado-check"
                    type="checkbox"
                    className="form-check-input"
                    checked={destacado}
                    onChange={(e) => setDestacado(e.target.checked)}
                    disabled={guardando}
                  />
                  <label
                    className="form-check-label small"
                    htmlFor="tablero-destacado-check"
                  >
                    Marcar como tablero destacado
                  </label>
                </div>
              )}
            </div>

            <div className="modal-footer border-0 pt-3 pb-1 px-2 gap-2">
              <button
                type="button"
                className="btn btn-light border rounded-pill px-4"
                onClick={onCerrar}
                disabled={guardando}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn btn-planify rounded-pill px-4 fw-semibold"
                disabled={guardando}
              >
                {guardando ? 'Guardando...' : esEdicion ? 'Guardar' : 'Crear'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}