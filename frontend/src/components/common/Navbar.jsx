import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const CLAVE_TEMA = 'planify-theme';

function obtenerTemaInicial() {
  const actual = document.documentElement.getAttribute('data-bs-theme');
  if (actual === 'dark' || actual === 'light') return actual;
  const guardado = localStorage.getItem(CLAVE_TEMA) || localStorage.getItem('tema');
  return guardado === 'dark' ? 'dark' : 'light';
}

export default function Navbar({ busqueda, onBuscarChange, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [tema, setTema] = useState(obtenerTemaInicial);

  useEffect(() => {
    document.documentElement.setAttribute('data-bs-theme', tema);
    localStorage.setItem(CLAVE_TEMA, tema);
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
    if (!busqueda.trim()) return;
    navigate('/resultados');
  }

  const esOscuro = tema === 'dark';

  return (
    <header>
      <nav className="navbar navbar-expand-md bg-white shadow-sm fixed-top">
        <div className="container">
          <Link className="navbar-brand fw-bold text-primary" to="/">
            Planify
          </Link>

          <button
            className="navbar-toggler border-0"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#menuPrincipal"
            aria-controls="menuPrincipal"
            aria-expanded="false"
            aria-label="Abrir menú"
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className="collapse navbar-collapse" id="menuPrincipal">
            <form
              className="d-flex flex-grow-1 my-3 my-lg-0 mx-lg-4"
              onSubmit={handleSubmit}
              role="search"
            >
              <input
                type="search"
                className="form-control rounded-pill px-3"
                placeholder="Buscar en tableros, columnas y tareas"
                aria-label="Buscar"
                value={busqueda}
                onChange={handleChange}
                required
              />
            </form>

            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                className="btn btn-light rounded-pill"
                aria-pressed={esOscuro}
                onClick={handleToggleTema}
              >
                {esOscuro ? 'Modo claro' : 'Modo noche'}
              </button>
              <button
                type="button"
                className="btn btn-light rounded-pill"
                onClick={onLogout}
              >
                Cerrar sesión
              </button>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
