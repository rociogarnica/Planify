import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import InicioPage from './pages/InicioPage';
import TableroPage from './pages/TableroPage';
import Navbar from './components/common/Navbar';
import ResultadosPage from './pages/ResultadosPage';

function leerUsuarioInicial() {
  try {
    const raw = localStorage.getItem('usuario');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function RutaProtegida({ estaAutenticado, busqueda, onBuscarChange, usuario, onLogout, children }) {
  if (!estaAutenticado) {
    return <Navigate to="/login" replace />;
  }

  return (
    <>
      <Navbar
        busqueda={busqueda}
        onBuscarChange={onBuscarChange}
        usuario={usuario}
        onLogout={onLogout}
      />
      {children}
    </>
  );
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [usuario, setUsuario] = useState(() => leerUsuarioInicial());
  const [busqueda, setBusqueda] = useState('');

  const estaAutenticado = Boolean(token);

  function handleLoginSuccess({ token: nuevoToken, usuario: nuevoUsuario }) {
    setToken(nuevoToken);
    setUsuario(nuevoUsuario);
  }

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    setToken('');
    setUsuario(null);
    setBusqueda('');
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            estaAutenticado ? (
              <Navigate to="/" replace />
            ) : (
              <LoginPage onLoginSuccess={handleLoginSuccess} />
            )
          }
        />

        <Route
          path="/"
          element={
            <RutaProtegida
              estaAutenticado={estaAutenticado}
              busqueda={busqueda}
              onBuscarChange={setBusqueda}
              usuario={usuario}
              onLogout={handleLogout}
            >
              <InicioPage />
            </RutaProtegida>
          }
        />

        <Route
          path="/tablero/:id"
          element={
            <RutaProtegida
              estaAutenticado={estaAutenticado}
              busqueda={busqueda}
              onBuscarChange={setBusqueda}
              usuario={usuario}
              onLogout={handleLogout}
            >
              <TableroPage />
            </RutaProtegida>
          }
        />

        <Route
          path="/resultados"
          element={
            <RutaProtegida
              estaAutenticado={estaAutenticado}
              busqueda={busqueda}
              onBuscarChange={setBusqueda}
              usuario={usuario}
              onLogout={handleLogout}
            >
              <ResultadosPage busqueda={busqueda} />
            </RutaProtegida>
          }
        />

        <Route
          path="*"
          element={<Navigate to={estaAutenticado ? '/' : '/login'} replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}