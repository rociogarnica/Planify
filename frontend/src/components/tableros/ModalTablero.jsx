import { useEffect, useState } from 'react';

const COLOR_DEFECTO_TABLERO = '#4f46e5';

const OPCIONES_EVENTO = [
  { valor: 'casamiento', etiqueta: 'Casamiento', imagen: '/img/casamiento.jpg' },
  { valor: 'cumpleanos', etiqueta: 'Cumpleaños', imagen: '/img/cumpleanos.jpg' },
  { valor: 'egreso', etiqueta: 'Egreso', imagen: '/img/egreso.jpg' },
  { valor: 'otro', etiqueta: 'Otro', imagen: '' },
  { valor: 'sin_imagen', etiqueta: 'Sin imagen (color por defecto)', imagen: '' },
];

function normalizarTexto(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function normalizarTipoInicial(tablero) {
  if (!tablero) return 'casamiento';

  const colorBase = normalizarTexto(tablero.color || '').replace(/\.[^.]+$/, '');
  if (['casamiento', 'cumpleanos', 'egreso'].includes(colorBase)) {
    return colorBase;
  }

  const tipo = normalizarTexto(tablero.tipoEvento || '');
  if (['casamiento', 'cumpleanos', 'egreso', 'otro', 'sin_imagen'].includes(tipo)) {
    return tipo;
  }
  if (tipo === 'sin-imagen') return 'sin_imagen';

  if (tablero.imagen?.includes('casamiento')) return 'casamiento';
  if (tablero.imagen?.includes('cumple')) return 'cumpleanos';
  if (tablero.imagen?.includes('egreso')) return 'egreso';

  return 'sin_imagen';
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
  const [validado, setValidado] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!abierto) return;
    setError('');
    setValidado(false);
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
  const imagenPreview = obtenerImagenPorTipo(tipoEvento);

  function handleSubmit(e) {
    e.preventDefault();
    setValidado(true);
    const limpio = nombre.trim();
    if (!limpio) {
      return;
    }

    const sinImagen = !imagenPreview;
    const payload = {
      nombre: limpio,
      color: sinImagen ? COLOR_DEFECTO_TABLERO : tipoEvento,
    };

    if (!esEdicion) {
      payload.destacado = destacado;
    }

    onGuardar(payload);
  }

  return (
    <div
      className="modal fade show d-block"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
    >
      <div className="modal-dialog modal-dialog-centered">
        <form
          className={`modal-content border-0 rounded-4 ${validado ? 'was-validated' : ''}`}
          onSubmit={handleSubmit}
          noValidate
        >
          <div className="modal-header border-0 pb-0">
            <h2 className="modal-title h5 fw-bold">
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

          <div className="modal-body">
            <div className="mb-3">
              <label htmlFor="nombre-tablero" className="form-label fw-semibold">
                Nombre del tablero
              </label>
              <input
                id="nombre-tablero"
                type="text"
                className="form-control rounded-pill px-3"
                maxLength={80}
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                disabled={guardando}
                autoFocus
                required
              />
              <div className="invalid-feedback">El nombre es obligatorio.</div>
            </div>

            <div className="mb-3">
              <span className="form-label d-block fw-semibold">Tipo de evento</span>
              <div className="d-flex flex-wrap gap-3">
                {OPCIONES_EVENTO.map((opcion) => (
                  <div key={opcion.valor} className="form-check">
                    <input
                      id={`tipo-${esEdicion ? 'editar-' : ''}${opcion.valor}`}
                      type="radio"
                      name={esEdicion ? 'tipoEventoEditar' : 'tipoEvento'}
                      className="form-check-input"
                      value={opcion.valor}
                      checked={tipoEvento === opcion.valor}
                      onChange={(e) => setTipoEvento(e.target.value)}
                      disabled={guardando}
                    />
                    <label
                      className="form-check-label"
                      htmlFor={`tipo-${esEdicion ? 'editar-' : ''}${opcion.valor}`}
                    >
                      {opcion.etiqueta}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div
              className={`ratio ratio-21x9 rounded-3 overflow-hidden ${esEdicion ? 'mb-2' : 'mb-3'}`}
              style={{ backgroundColor: COLOR_DEFECTO_TABLERO }}
            >
              {imagenPreview && (
                <img src={imagenPreview} alt="" className="object-fit-cover" />
              )}
            </div>

            {!esEdicion && (
              <div className="form-check">
                <input
                  id="tablero-destacado-check"
                  type="checkbox"
                  className="form-check-input"
                  checked={destacado}
                  onChange={(e) => setDestacado(e.target.checked)}
                  disabled={guardando}
                />
                <label className="form-check-label" htmlFor="tablero-destacado-check">
                  Marcar como tablero destacado
                </label>
              </div>
            )}

            {error && (
              <div className="alert alert-danger rounded-4 mt-3 mb-0" role="alert">
                {error}
              </div>
            )}
          </div>

          <div className="modal-footer border-0 pt-0">
            <button
              type="button"
              className="btn btn-light rounded-pill px-4"
              onClick={onCerrar}
              disabled={guardando}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn btn-primary rounded-pill px-4"
              disabled={guardando}
            >
              {guardando ? 'Guardando...' : esEdicion ? 'Guardar' : 'Crear'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
