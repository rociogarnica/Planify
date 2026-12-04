export default function Boton({
  texto,
  variante = 'planify',
  onClick,
  disabled = false,
  type = 'button',
  className = '',
}) {
  return (
    <button
      type={type}
      className={`btn btn-${variante} ${className}`.trim()}
      onClick={onClick}
      disabled={disabled}
    >
      {texto}
    </button>
  );
}