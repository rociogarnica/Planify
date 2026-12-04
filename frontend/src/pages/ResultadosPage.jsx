import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../services/api';

const ETIQUETAS_TIPO = {
  tablero: 'Tablero',
  columna: 'Columna',
  tarea: 'Tarea',
};

function obtenerId(item) {
  return item?._id || item?.id;
}

function normalizarTexto(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function textoDetalle(resultado) {
  if (resultado.tipo === 'tarea') {
    return `Tablero: ${resultado.tableroNombre} · Columna: ${resultado.columnaNombre}`;
  }
  if (resultado.tipo === 'columna') {
    return `Tablero: ${resultado.tableroNombre}`;
  }
  return 'Ir al tablero';
}

export default function ResultadosPage({ busqueda = '' }) {
  const [tableros, setTableros] = useState([]);
  const [columnasConTablero, setColumnasConTablero] = useState([]);
  const [tareasConContexto, setTareasConContexto] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Planify | Resultados';
  }, []);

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

  const textoLimpio = busqueda.trim();
  const termino = normalizarTexto(textoLimpio);

  const resultados = useMemo(() => {
    if (!termino) return [];
    const coincide = (valor) => normalizarTexto(valor).includes(termino);
    const lista = [];

    tableros
      .filter((t) => coincide(t.nombre || t.titulo))
      .forEach((t) => {
        lista.push({
          key: `tablero-${obtenerId(t)}`,
          tipo: 'tablero',
          titulo: t.nombre || t.titulo,
          tableroId: obtenerId(t),
          tableroNombre: t.nombre || t.titulo,
        });
      });

    columnasConTablero
      .filter((c) => coincide(c.nombre || c.titulo))
      .forEach((c) => {
        lista.push({
          key: `columna-${obtenerId(c)}`,
          tipo: 'columna',
          titulo: c.nombre || c.titulo,
          tableroId: c.tableroId,
          tableroNombre: c.tableroNombre,
        });
      });

    tareasConContexto
      .filter(
        (t) =>
          coincide(t.titulo || t.nombre) ||
          coincide(t.descripcion) ||
          coincide(t.etiqueta || t.rubro || t.categoria)
      )
      .forEach((t) => {
        lista.push({
          key: `tarea-${obtenerId(t)}`,
          tipo: 'tarea',
          titulo: t.titulo || t.nombre,
          tableroId: t.tableroId,
          tableroNombre: t.tableroNombre,
          columnaNombre: t.columnaNombre,
        });
      });

    return lista;
  }, [termino, tableros, columnasConTablero, tareasConContexto]);

  return (
    <main className="container py-4">
      <h1 className="h3 fw-bold mb-1">
        {!textoLimpio
          ? 'Buscar'
          : cargando
            ? `Buscando «${textoLimpio}»...`
            : `Resultados para «${textoLimpio}»`}
      </h1>

      {textoLimpio && !cargando && !error && (
        <p className="text-secondary mb-4">
          {resultados.length === 1 ? '1 resultado' : `${resultados.length} resultados`}
        </p>
      )}

      {cargando && (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
        </div>
      )}

      {error && (
        <div className="alert alert-danger rounded-4" role="alert">
          {error}
        </div>
      )}

      {!cargando && !error && !textoLimpio && (
        <p className="text-center text-secondary py-5">
          Escribí una palabra en el buscador de arriba para encontrar tableros, columnas y tareas.
        </p>
      )}

      {!cargando && !error && textoLimpio && resultados.length === 0 && (
        <p className="text-center text-secondary py-5">
          No encontramos nada para «{textoLimpio}». Probá con otra palabra.
        </p>
      )}

      {!cargando && !error && resultados.length > 0 && (
        <div className="list-group list-group-flush rounded-4 shadow-sm overflow-hidden">
          {resultados.map((resultado) => (
            <Link
              key={resultado.key}
              to={`/tablero/${resultado.tableroId}`}
              className="list-group-item list-group-item-action d-flex justify-content-between align-items-start gap-3 py-3"
            >
              <div>
                <div className="fw-semibold">{resultado.titulo}</div>
                <div className="small text-secondary">{textoDetalle(resultado)}</div>
              </div>
              <span className="badge rounded-pill text-bg-light">
                {ETIQUETAS_TIPO[resultado.tipo]}
              </span>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
