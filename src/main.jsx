import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { DslConfigProvider } from './context/DslConfigContext';
import './index.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <DslConfigProvider>
          <App />
        </DslConfigProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
