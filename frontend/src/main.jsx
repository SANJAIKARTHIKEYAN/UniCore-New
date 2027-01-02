import 'material-symbols/outlined.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/index.css';
import './styles/portal-motion.css';
import './styles/academic-crystal.css';
import { initializeMotion } from './components/shared/crystalMotionUtils.js';

initializeMotion();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
