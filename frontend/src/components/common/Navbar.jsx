import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

export default function Navbar({ busqueda, onBuscarChange, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [tema, setTema] = useState(
    () => document.documentElement.getAttribute('data-bs-theme') || localStorage.getItem('tema') || 'light'
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-bs-theme', tema);
    localStorage.setItem('tema', tema);
  }, [tema]);

  function handleToggleTema() {
    setTema((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }

  function handleChange(e) {
    const valor = e.target.value;
    onBuscarChange(valor);

    if (valor.trim() && location.pathname !== '/resultados') {
      navigate('/resultados');
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    navigate('/resultados');
  }

  const esOscuro = tema === 'dark';

  return (
    <nav className="navbar navbar-expand-lg border-bottom fixed-top">
      <div className="container gap-3">
        <Link className="navbar-brand fw-bold text-planify mb-0" to="/">
          Planify
        </Link>

        <form className="flex-grow-1" style={{ maxWidth: '720px' }} onSubmit={handleSubmit} role="search">
          <input
            type="search"
            className="form-control rounded-pill px-3"
            placeholder="Buscar en tableros, columnas y tareas"
            aria-label="Buscar en tableros, columnas y tareas"
            value={busqueda}
            onChange={handleChange}
          />
        </form>

        <div className="d-flex align-items-center gap-2 ms-auto">
          <button
            type="button"
            className="btn btn-light border rounded-pill px-3 btn-sm"
            onClick={handleToggleTema}
          >
            {esOscuro ? 'Modo claro' : 'Modo oscuro'}
          </button>
          <button
            type="button"
            className="btn btn-light border rounded-pill px-3 btn-sm"
            onClick={onLogout}
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    </nav>
  );
}