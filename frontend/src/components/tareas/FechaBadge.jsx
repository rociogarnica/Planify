const MS_POR_DIA = 1000 * 60 * 60 * 24;

function parsearFechaLocal(valor) {
  if (!valor) return null;
  const str = String(valor).trim();

  const matchIso = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (matchIso) {
    return new Date(Number(matchIso[1]), Number(matchIso[2]) - 1, Number(matchIso[3]));
  }

  const matchAr = str.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (matchAr) {
    return new Date(Number(matchAr[3]), Number(matchAr[2]) - 1, Number(matchAr[1]));
  }

  const fecha = new Date(str);
  if (Number.isNaN(fecha.getTime())) return null;
  return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
}

function obtenerEstadoFecha(valor) {
  const fechaObjetivo = parsearFechaLocal(valor);
  if (!fechaObjetivo) return null;

  const ahora = new Date();
  const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  const diffDias = Math.round((fechaObjetivo - hoy) / MS_POR_DIA);

  if (diffDias < 0) {
    return { texto: 'Vencido', clase: 'badge-prioridad-alta' };
  }
  if (diffDias === 0) {
    return { texto: 'Vence hoy', clase: 'badge-prioridad-alta' };
  }
  if (diffDias === 1) {
    return { texto: 'Mañana', clase: 'badge-prioridad-media' };
  }
  if (diffDias <= 3) {
    return { texto: 'Pronto a vencer', clase: 'badge-prioridad-media' };
  }

  return null;
}

export default function FechaBadge({ fecha }) {
  const estado = obtenerEstadoFecha(fecha);
  if (!estado) return null;

  return (
    <span className={`badge ${estado.clase} rounded-2 px-2 py-1 fw-medium`}>
      {estado.texto}
    </span>
  );
}