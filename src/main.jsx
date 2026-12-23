import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { theme } from './config/theme.js';
import App from './App.jsx';
import './index.css';

for (const [key, value] of Object.entries(theme)) {
  document.documentElement.style.setProperty(`--gym-${key}`, value);
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);
