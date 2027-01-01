import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import '@fontsource/sprat/100.css';
import '@fontsource/overused-grotesk/400.css';
import '@fontsource/overused-grotesk/500.css';
import './styles/tokens.css';
import './styles/global.css';
import App from './App.jsx';
import { registerSW } from './registerSW.js';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
);

registerSW();
