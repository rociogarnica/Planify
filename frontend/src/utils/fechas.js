export function obtenerEstadoFecha(fechaStr, nombreColumna = '') {
  if (!fechaStr) return null;

  const col = nombreColumna.toLowerCase();
  if (col.includes('listo') || col.includes('hecho') || col.includes('complet')) {
    return 'Listo';
  }

  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  const fechaTarea = new Date(fechaStr);
  if (Number.isNaN(fechaTarea.getTime())) return null;
  fechaTarea.setHours(0, 0, 0, 0);

  const diffDias = Math.round((fechaTarea - hoy) / (1000 * 60 * 60 * 24));

  if (diffDias < 0) return 'Vencida';
  if (diffDias === 0) return 'Hoy';
  if (diffDias === 1) return 'Mañana';
  if (diffDias <= 7) return 'Pronto';
  return null;
}