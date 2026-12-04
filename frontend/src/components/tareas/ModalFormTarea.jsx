import { useEffect, useState } from 'react';

const CATEGORIAS_EVENTO = [
  'Catering',
  'DJ / Música',
  'Salón',
  'Decoración',
  'Fotografía',
  'Invitaciones',
  'Otro',
];

const PRIORIDADES = [
  'Prioridad alta',
  'Prioridad media',
  'Prioridad baja',
];

const MAPA_PRIORIDAD_API = {
  'Prioridad alta': 'alta',
  'Prioridad media': 'media',
  'Prioridad baja': 'baja',
};

function formatearFechaInput(valor) {
  if (!valor) return '';
  const str = String(valor).trim();

  const matchIso = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (matchIso) return matchIso[1];

  const matchAr = str.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (matchAr) return `${matchAr[3]}-${matchAr[2]}-${matchAr[1]}`;

  const fecha = new Date(str);
  if (Number.isNaN(fecha.getTime())) return '';
  return fecha.toISOString().slice(0, 10);
}

export default function ModalFormTarea({
  abierto,
  tareaInicial = null,
  guardando = false,
  onGuardar,
  onCerrar,
}) {
  const [nombre, setNombre] = useState('');
  const [categoria, setCategoria] = useState('');
  const [fechaVencimiento, setFechaVencimiento] = useState('');
  const [prioridad, setPrioridad] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!abierto) return;
    setError('');

    if (tareaInicial) {
      setNombre(tareaInicial.titulo || tareaInicial.nombre || '');
      setCategoria(tareaInicial.rubro || tareaInicial.categoria || '');
      setFechaVencimiento(
        formatearFechaInput(tareaInicial.fechaVencimiento || tareaInicial.fecha)
      );
      setPrioridad(tareaInicial.prioridad || '');
      setDescripcion(tareaInicial.descripcion || '');
    } else {
      setNombre('');
      setCategoria('');
      setFechaVencimiento('');
      setPrioridad('');
      setDescripcion('');
    }
  }, [abierto, tareaInicial]);

  function handleSubmit(e) {
    e.preventDefault();
    const nombreLimpio = nombre.trim();
    if (!nombreLimpio) {
      setError('Ingresá un nombre para la tarea.');
      return;
    }

    const prioridadNormalizada = prioridad
      ? MAPA_PRIORIDAD_API[prioridad] || prioridad.toLowerCase()
      : undefined;
    const fechaLimpia = fechaVencimiento || undefined;

    onGuardar({
      titulo: nombreLimpio,
      nombre: nombreLimpio,
      rubro: categoria || undefined,
      categoria: categoria || undefined,
      fechaVencimiento: fechaLimpia,
      fecha: fechaLimpia,
      prioridad: prioridadNormalizada,
      descripcion: descripcion.trim(),
    });
  }

  if (!abierto) return null;

  const esEdicion = Boolean(tareaInicial);
  const opcionesCategoria =
    categoria && !CATEGORIAS_EVENTO.includes(categoria)
      ? [categoria, ...CATEGORIAS_EVENTO]
      : CATEGORIAS_EVENTO;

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
                {esEdicion ? 'Editar tarea' : 'Nueva tarea'}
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
                <label htmlFor="tarea-nombre" className="form-label small fw-semibold mb-1">
                  Nombre
                </label>
                <input
                  id="tarea-nombre"
                  type="text"
                  className="form-control rounded-pill px-3 py-2"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej.: Pedir presupuesto DJ"
                  disabled={guardando}
                  autoFocus
                />
              </div>

              <div className="mb-3">
                <label htmlFor="tarea-categoria" className="form-label small fw-semibold mb-1">
                  Categoría
                </label>
                <select
                  id="tarea-categoria"
                  className="form-select rounded-pill px-3 py-2"
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  disabled={guardando}
                >
                  <option value="">Seleccioná una categoría</option>
                  {opcionesCategoria.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-12 col-sm-6">
                  <label htmlFor="tarea-fecha" className="form-label small fw-semibold mb-1">
                    Fecha de vencimiento
                  </label>
                  <input
                    id="tarea-fecha"
                    type="date"
                    className="form-control rounded-pill px-3 py-2"
                    value={fechaVencimiento}
                    onChange={(e) => setFechaVencimiento(e.target.value)}
                    disabled={guardando}
                  />
                </div>

                <div className="col-12 col-sm-6">
                  <label htmlFor="tarea-prioridad" className="form-label small fw-semibold mb-1">
                    Prioridad
                  </label>
                  <select
                    id="tarea-prioridad"
                    className="form-select rounded-pill px-3 py-2"
                    value={prioridad}
                    onChange={(e) => setPrioridad(e.target.value)}
                    disabled={guardando}
                  >
                    <option value="">Selección Prioridad</option>
                    {PRIORIDADES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mb-3">
                <label htmlFor="tarea-descripcion" className="form-label small fw-semibold mb-1">
                  Descripción (opcional)
                </label>
                <textarea
                  id="tarea-descripcion"
                  rows="3"
                  className="form-control rounded-3 px-3 py-2"
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  placeholder="Agregá notas o detalles adicionales..."
                  disabled={guardando}
                />
              </div>

              <div className="d-flex flex-column gap-2 pt-1">
                <button
                  type="button"
                  className="btn btn-light border rounded-pill w-100 py-2 fw-medium"
                  onClick={onCerrar}
                  disabled={guardando}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn btn-planify rounded-pill w-100 py-2 fw-semibold"
                  disabled={guardando}
                >
                  {guardando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Crear tarea'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}