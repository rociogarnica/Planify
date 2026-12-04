import { useEffect, useState } from 'react';
import { apiFetch } from '../services/api';

export default function LoginPage({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [tema, setTema] = useState(
    () =>
      document.documentElement.getAttribute('data-bs-theme') ||
      localStorage.getItem('tema') ||
      'light'
  );

  useEffect(() => {
    document.title = 'Planify | Iniciar sesión';
    document.documentElement.setAttribute('data-bs-theme', tema);
    localStorage.setItem('tema', tema);
  }, [tema]);

  function handleToggleTema() {
    setTema((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Completá tu email y contraseña.');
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
      setError(err.message || 'No se pudo iniciar sesión.');
    } finally {
      setCargando(false);
    }
  }

  const esOscuro = tema === 'dark';

  return (
    <div
      className="min-vh-100 d-flex align-items-center justify-content-center bg-login position-relative p-3"
      style={{ marginTop: '-4.5rem' }}
    >
      <button
        type="button"
        className="btn btn-light rounded-pill px-3 btn-sm position-absolute top-0 end-0 m-3 shadow-sm"
        onClick={handleToggleTema}
      >
        {esOscuro ? 'Modo claro' : 'Modo noche'}
      </button>

      <div
        className="card border-0 shadow rounded-4 w-100"
        style={{ maxWidth: '400px' }}
      >
        <div className="card-body p-4 p-sm-5">
          <h1 className="h3 fw-bold text-planify mb-1">Planify</h1>
          <p className="text-body-secondary small mb-4">
            Iniciá sesión para ver tus eventos
          </p>

          {error && (
            <div className="alert alert-danger py-2 small" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="login-email" className="form-label fw-semibold small">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                className="form-control rounded-pill px-3"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={cargando}
                autoFocus
              />
            </div>

            <div className="mb-4">
              <label htmlFor="login-password" className="form-label fw-semibold small">
                Contraseña
              </label>
              <input
                id="login-password"
                type="password"
                className="form-control rounded-pill px-3"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={cargando}
              />
            </div>

            <button
              type="submit"
              className="btn btn-planify rounded-pill w-100 py-2 fw-semibold"
              disabled={cargando}
            >
              {cargando ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}