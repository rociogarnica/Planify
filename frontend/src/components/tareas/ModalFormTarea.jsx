import { useEffect, useState } from 'react';

const CATEGORIAS_TAREA = ['Catering', 'Locaciones', 'Invitados', 'Proveedores'];

const PRIORIDADES_OPCIONES = [
  { valor: 'alta', etiqueta: 'Alta' },
  { valor: 'media', etiqueta: 'Media' },
  { valor: 'baja', etiqueta: 'Baja' },
];

function formatearFechaInput(valor) {
  if (!valor) return '';
  const str = String(valor).trim();

  const matchSoloFecha = str.match(/^(\d{4}-\d{2}-\d{2})$/);
  if (matchSoloFecha) return matchSoloFecha[1];

  const matchAr = str.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (matchAr) return `${matchAr[3]}-${matchAr[2]}-${matchAr[1]}`;

  const fecha = new Date(str);
  if (Number.isNaN(fecha.getTime())) return '';
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

function convertirInputFechaAISO(valorFecha) {
  if (!valorFecha) return undefined;
  const [anio, mes, dia] = valorFecha.split('-').map(Number);
  if (!anio || !mes || !dia) return undefined;
  return new Date(anio, mes - 1, dia, 12, 0, 0).toISOString();
}

function normalizarPrioridadInicial(valor) {
  const limpia = String(valor || '').trim().toLowerCase();
  if (limpia === 'alta' || limpia === 'prioridad alta') return 'alta';
  if (limpia === 'media' || limpia === 'prioridad media') return 'media';
  if (limpia === 'baja' || limpia === 'prioridad baja') return 'baja';
  return '';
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
      const catRaw = (
        tareaInicial.etiqueta ||
        tareaInicial.rubro ||
        tareaInicial.categoria ||
        ''
      ).trim();
      const catEncontrada = CATEGORIAS_TAREA.find(
        (c) => c.toLowerCase() === catRaw.toLowerCase()
      );
      setCategoria(catEncontrada || catRaw);
      setFechaVencimiento(
        formatearFechaInput(
          tareaInicial.fechaLimite || tareaInicial.fechaVencimiento || tareaInicial.fecha
        )
      );
      setPrioridad(normalizarPrioridadInicial(tareaInicial.prioridad));
      setDescripcion(typeof tareaInicial.descripcion === 'string' ? tareaInicial.descripcion : '');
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
    setError('');

    const tituloLimpio = nombre.trim();
    if (!tituloLimpio) {
      setError('El nombre de la tarea es obligatorio.');
      return;
    }
    if (!categoria) {
      setError('Seleccioná una categoría válida.');
      return;
    }
    if (!fechaVencimiento) {
      setError('La fecha de vencimiento es obligatoria.');
      return;
    }
    if (!prioridad) {
      setError('Seleccioná una prioridad válida.');
      return;
    }

    const fechaISO = convertirInputFechaAISO(fechaVencimiento);
    if (!fechaISO) {
      setError('La fecha de vencimiento no es válida.');
      return;
    }

    onGuardar({
      titulo: tituloLimpio,
      etiqueta: categoria,
      fechaLimite: fechaISO,
      prioridad,
      descripcion: descripcion.trim(),
    });
  }

  if (!abierto) return null;

  const esEdicion = Boolean(tareaInicial);
  const opcionesCategoria =
    categoria && !CATEGORIAS_TAREA.includes(categoria)
      ? [categoria, ...CATEGORIAS_TAREA]
      : CATEGORIAS_TAREA;

  return (
    <div
      className="modal fade show d-block"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
      tabIndex="-1"
      role="dialog"
      aria-modal="true"
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content rounded-4 border-0 shadow p-2 p-md-3">
          <div className="modal-header border-0 pb-1">
            <h2 className="modal-title fs-4 fw-bold">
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

          <form onSubmit={handleSubmit} noValidate>
            <div className="modal-body d-flex flex-column gap-3">
              <div>
                <label htmlFor="input-tarea-titulo" className="form-label fw-semibold">
                  Nombre
                </label>
                <input
                  id="input-tarea-titulo"
                  type="text"
                  className="form-control rounded-pill px-3 py-2"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej.: Pedir presupuesto DJ"
                  disabled={guardando}
                  autoFocus
                  required
                />
              </div>

              <div>
                <label htmlFor="input-tarea-categoria" className="form-label fw-semibold">
                  Categoría
                </label>
                <select
                  id="input-tarea-categoria"
                  className="form-select rounded-pill px-3 py-2"
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  disabled={guardando}
                  required
                >
                  <option value="" disabled>
                    Seleccioná una categoría
                  </option>
                  {opcionesCategoria.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="row g-3">
                <div className="col-12 col-md-6">
                  <label htmlFor="input-tarea-fecha" className="form-label fw-semibold">
                    Fecha de vencimiento
                  </label>
                  <input
                    id="input-tarea-fecha"
                    type="date"
                    className="form-control rounded-pill px-3 py-2"
                    value={fechaVencimiento}
                    onChange={(e) => setFechaVencimiento(e.target.value)}
                    disabled={guardando}
                    required
                  />
                </div>

                <div className="col-12 col-md-6">
                  <label htmlFor="input-tarea-prioridad" className="form-label fw-semibold">
                    Prioridad
                  </label>
                  <select
                    id="input-tarea-prioridad"
                    className="form-select rounded-pill px-3 py-2"
                    value={prioridad}
                    onChange={(e) => setPrioridad(e.target.value)}
                    disabled={guardando}
                    required
                  >
                    <option value="" disabled>
                      Selección Prioridad
                    </option>
                    {PRIORIDADES_OPCIONES.map((op) => (
                      <option key={op.valor} value={op.valor}>
                        {op.etiqueta}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="input-tarea-descripcion" className="form-label fw-semibold">
                  Descripción <span className="text-secondary fw-normal">(opcional)</span>
                </label>
                <textarea
                  id="input-tarea-descripcion"
                  rows={3}
                  className="form-control rounded-4 px-3 py-2"
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  placeholder="Agregá notas o detalles adicionales..."
                  disabled={guardando}
                />
              </div>

              {error && (
                <div className="alert alert-danger rounded-4 mb-0" role="alert">
                  {error}
                </div>
              )}
            </div>

            <div className="modal-footer border-0 pt-0 d-flex flex-column gap-2">
              <button
                type="button"
                className="btn btn-soft-planify rounded-pill px-4 py-2 fw-semibold w-100 m-0"
                onClick={onCerrar}
                disabled={guardando}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn btn-planify rounded-pill px-4 py-2 fw-semibold w-100 m-0"
                disabled={guardando}
              >
                {guardando ? 'Guardando...' : esEdicion ? 'Guardar cambios' : 'Crear tarea'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
