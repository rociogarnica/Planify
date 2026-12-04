const MS_POR_DIA = 1000 * 60 * 60 * 24;

function parsearFechaLocal(valor) {
  if (!valor) return null;
  const str = String(valor).trim();

  const matchSoloFecha = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (matchSoloFecha) {
    return new Date(
      Number(matchSoloFecha[1]),
      Number(matchSoloFecha[2]) - 1,
      Number(matchSoloFecha[3])
    );
  }

  const matchAr = str.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (matchAr) {
    return new Date(Number(matchAr[3]), Number(matchAr[2]) - 1, Number(matchAr[1]));
  }

  const fecha = new Date(str);
  if (Number.isNaN(fecha.getTime())) return null;
  return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
}

export default function FechaBadge({ fecha }) {
  const limite = parsearFechaLocal(fecha);
  if (!limite) return null;

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const diffDias = Math.round((limite - hoy) / MS_POR_DIA);

  let estado = limite.toLocaleDateString('es-AR');
  let clasesFecha = 'bg-secondary-subtle text-secondary-emphasis';

  if (diffDias < 0) {
    estado = 'Vencida';
    clasesFecha = 'bg-danger-subtle text-danger-emphasis';
  } else if (diffDias === 0) {
    estado = 'Vence hoy';
    clasesFecha = 'bg-warning-subtle text-warning-emphasis';
  } else if (diffDias === 1) {
    estado = 'Vence mañana';
    clasesFecha = 'bg-warning-subtle text-warning-emphasis';
  }

  return <span className={`badge rounded-pill px-3 py-2 ${clasesFecha}`}>{estado}</span>;
}
