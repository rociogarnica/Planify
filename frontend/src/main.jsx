import React from 'react';
import ReactDOM from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import 'bootstrap-icons/font/bootstrap-icons.css';
import '/src/index.css';
import App from './App.jsx';

const temaGuardado =
  localStorage.getItem('planify-theme') || localStorage.getItem('tema') || 'light';
document.documentElement.setAttribute('data-bs-theme', temaGuardado === 'dark' ? 'dark' : 'light');

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);