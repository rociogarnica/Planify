import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import FechaBadge from '../components/tareas/FechaBadge';

function obtenerId(item) {
  return item?._id || item?.id;
}

export default function ResultadosPage({ busqueda = '' }) {
  const [tableros, setTableros] = useState([]);
  const [columnasConTablero, setColumnasConTablero] = useState([]);
  const [tareasConContexto, setTareasConContexto] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;

    async function cargarTodo() {
      setCargando(true);
      setError('');

      try {
        const dataTableros = await apiFetch('/tableros');
        const listaTableros = Array.isArray(dataTableros)
          ? dataTableros
          : dataTableros.tableros || [];

        const respuestasColumnas = await Promise.all(
          listaTableros.map(async (tablero) => {
            const tabId = obtenerId(tablero);
            try {
              const resCols = await apiFetch(`/tableros/${tabId}/columnas`);
              const cols = Array.isArray(resCols) ? resCols : resCols.columnas || [];
              return { tablero, columnas: cols };
            } catch {
              return { tablero, columnas: [] };
            }
          })
        );

        const colsPlanas = [];
        const tareasPlanas = [];

        for (const { tablero, columnas } of respuestasColumnas) {
          const tabId = obtenerId(tablero);
          const tabNombre = tablero.nombre || tablero.titulo || 'Tablero';

          for (const col of columnas) {
            const colId = obtenerId(col);
            const colNombre = col.nombre || col.titulo || 'Columna';

            colsPlanas.push({
              ...col,
              tableroId: tabId,
              tableroNombre: tabNombre,
            });

            if (Array.isArray(col.tareas)) {
              for (const tarea of col.tareas) {
                tareasPlanas.push({
                  ...tarea,
                  columnaId: colId,
                  columnaNombre: colNombre,
                  tableroId: tabId,
                  tableroNombre: tabNombre,
                });
              }
            }
          }
        }

        if (activo) {
          setTableros(listaTableros);
          setColumnasConTablero(colsPlanas);
          setTareasConContexto(tareasPlanas);
        }
      } catch (err) {
        if (activo) {
          setError(err.message || 'No se pudieron cargar los resultados.');
        }
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    }

    cargarTodo();

    return () => {
      activo = false;
    };
  }, []);

  const termino = busqueda.trim().toLowerCase();

  const { tablerosFiltrados, columnasFiltradas, tareasFiltradas } = useMemo(() => {
    if (!termino) {
      return {
        tablerosFiltrados: [],
        columnasFiltradas: [],
        tareasFiltradas: [],
      };
    }

    const tabs = tableros.filter((t) => {
      const nombre = (t.nombre || t.titulo || '').toLowerCase();
      const tipo = (t.tipoEvento || '').toLowerCase();
      return nombre.includes(termino) || tipo.includes(termino);
    });

    const cols = columnasConTablero.filter((c) => {
      const nombre = (c.nombre || c.titulo || '').toLowerCase();
      return nombre.includes(termino);
    });

    const tareas = tareasConContexto.filter((t) => {
      const titulo = (t.titulo || t.nombre || '').toLowerCase();
      const desc = (t.descripcion || '').toLowerCase();
      const rubro = (t.rubro || t.categoria || '').toLowerCase();
      return titulo.includes(termino) || desc.includes(termino) || rubro.includes(termino);
    });

    return {
      tablerosFiltrados: tabs,
      columnasFiltradas: cols,
      tareasFiltradas: tareas,
    };
  }, [termino, tableros, columnasConTablero, tareasConContexto]);

  const totalCoincidencias =
    tablerosFiltrados.length + columnasFiltradas.length + tareasFiltradas.length;

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <Link to="/" className="small text-decoration-none text-planify d-inline-block mb-1">
            &lt; Volver a mis eventos
          </Link>
          <h1 className="h4 fw-bold mb-0">
            {termino ? `Resultados para "${busqueda.trim()}"` : 'Buscador global'}
          </h1>
        </div>

        {termino && !cargando && (
          <span className="badge badge-planify border fs-6">
            {totalCoincidencias} {totalCoincidencias === 1 ? 'coincidencia' : 'coincidencias'}
          </span>
        )}
      </div>

      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {cargando ? (
        <p className="text-body-secondary">Buscando en tus eventos...</p>
      ) : !termino ? (
        <p className="text-body-secondary">
          Escribí en la barra superior para buscar tableros, columnas o tareas.
        </p>
      ) : totalCoincidencias === 0 ? (
        <p className="text-body-secondary">
          No se encontraron tableros, columnas ni tareas que coincidan con "{busqueda.trim()}".
        </p>
      ) : (
        <div className="d-flex flex-column gap-4">
          {tablerosFiltrados.length > 0 && (
            <section>
              <h2 className="h5 fw-bold mb-3">Tableros ({tablerosFiltrados.length})</h2>
              <div className="row g-3">
                {tablerosFiltrados.map((tablero) => (
                  <div key={obtenerId(tablero)} className="col-12 col-sm-6 col-md-4">
                    <Link
                      to={`/tablero/${obtenerId(tablero)}`}
                      className="card h-100 text-decoration-none shadow-sm"
                    >
                      <div className="card-body">
                        <h3 className="h6 card-title fw-bold text-dark mb-1">
                          {tablero.nombre || tablero.titulo}
                        </h3>
                        {tablero.tipoEvento && (
                          <span className="badge badge-planify">{tablero.tipoEvento}</span>
                        )}
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            </section>
          )}

          {columnasFiltradas.length > 0 && (
            <section>
              <h2 className="h5 fw-bold mb-3">Columnas ({columnasFiltradas.length})</h2>
              <div className="list-group">
                {columnasFiltradas.map((col) => (
                  <Link
                    key={obtenerId(col)}
                    to={`/tablero/${col.tableroId}`}
                    className="list-group-item list-group-item-action d-flex justify-content-between align-items-center"
                  >
                    <span className="fw-semibold">{col.nombre || col.titulo}</span>
                    <span className="badge badge-planify">En: {col.tableroNombre}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {tareasFiltradas.length > 0 && (
            <section>
              <h2 className="h5 fw-bold mb-3">Tareas ({tareasFiltradas.length})</h2>
              <div className="list-group">
                {tareasFiltradas.map((tarea) => (
                  <Link
                    key={obtenerId(tarea)}
                    to={`/tablero/${tarea.tableroId}`}
                    className="list-group-item list-group-item-action"
                  >
                    <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-1">
                      <span className="fw-semibold">{tarea.titulo || tarea.nombre}</span>
                      <div className="d-flex flex-wrap gap-1">
                        {tarea.rubro && (
                          <span className="badge badge-planify">{tarea.rubro}</span>
                        )}
                        <FechaBadge
                          fecha={tarea.fechaVencimiento || tarea.fecha}
                          nombreColumna={tarea.columnaNombre}
                        />
                      </div>
                    </div>
                    <small className="text-body-secondary">
                      Tablero: <strong>{tarea.tableroNombre}</strong> · Columna:{' '}
                      <strong>{tarea.columnaNombre}</strong>
                    </small>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}