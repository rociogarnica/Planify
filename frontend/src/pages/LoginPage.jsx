import { useEffect, useState } from 'react';
import { apiFetch } from '../services/api';

const CLAVE_TEMA = 'planify-theme';

function obtenerTemaInicial() {
  const actual = document.documentElement.getAttribute('data-bs-theme');
  if (actual === 'dark' || actual === 'light') return actual;
  const guardado = localStorage.getItem(CLAVE_TEMA) || localStorage.getItem('tema');
  return guardado === 'dark' ? 'dark' : 'light';
}

export default function LoginPage({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [validado, setValidado] = useState(false);
  const [tema, setTema] = useState(obtenerTemaInicial);

  useEffect(() => {
    document.title = 'Planify | Iniciar sesión';
    document.documentElement.setAttribute('data-bs-theme', tema);
    localStorage.setItem(CLAVE_TEMA, tema);
    localStorage.setItem('tema', tema);
  }, [tema]);

  function handleToggleTema() {
    setTema((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setValidado(true);

    if (!e.currentTarget.checkValidity()) {
      return;
    }

    setCargando(true);
    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const token = data.token || data.accessToken || '';
      const usuario = data.usuario || data.user || { email: email.trim() };

      if (token) {
        localStorage.setItem('token', token);
      }
      localStorage.setItem('usuario', JSON.stringify(usuario));

      onLoginSuccess?.({ token, usuario });
    } catch (err) {
      setError(err.message || 'Email o contraseña incorrectos.');
    } finally {
      setCargando(false);
    }
  }

  const esOscuro = tema === 'dark';

  return (
    <div className="bg-login min-vh-100" style={{ marginTop: '-4.5rem' }}>
      <button
        type="button"
        className="btn btn-light rounded-pill position-fixed top-0 end-0 m-3"
        aria-pressed={esOscuro}
        onClick={handleToggleTema}
      >
        {esOscuro ? 'Modo claro' : 'Modo noche'}
      </button>

      <main className="container">
        <div className="row min-vh-100 align-items-center justify-content-center">
          <div className="col-12 col-sm-8 col-md-6 col-lg-4">
            <div className="card border-0 rounded-4 shadow-sm">
              <div className="card-body p-4 p-md-5">
                <h1 className="h3 fw-bold text-primary mb-1">Planify</h1>
                <p className="text-secondary mb-4">Iniciá sesión para ver tus eventos</p>

                <form
                  className={validado ? 'was-validated' : ''}
                  onSubmit={handleSubmit}
                  noValidate
                >
                  <div className="mb-3">
                    <label htmlFor="email" className="form-label fw-semibold">
                      Email
                    </label>
                    <input
                      id="email"
                      type="email"
                      className="form-control rounded-pill px-3"
                      autoComplete="username"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError('');
                      }}
                      disabled={cargando}
                      required
                    />
                    <div className="invalid-feedback">Ingresá un email válido.</div>
                  </div>

                  <div className="mb-3">
                    <label htmlFor="password" className="form-label fw-semibold">
                      Contraseña
                    </label>
                    <input
                      id="password"
                      type="password"
                      className="form-control rounded-pill px-3"
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (error) setError('');
                      }}
                      disabled={cargando}
                      required
                    />
                    <div className="invalid-feedback">Ingresá tu contraseña.</div>
                  </div>

                  {error && (
                    <div className="alert alert-danger rounded-4" role="alert">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="btn btn-primary rounded-pill w-100 py-2"
                    disabled={cargando}
                  >
                    {cargando && (
                      <span
                        className="spinner-border spinner-border-sm me-2"
                        aria-hidden="true"
                      />
                    )}
                    Entrar
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
