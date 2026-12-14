import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/anton/400.css';
import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/700.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/dm-mono/400.css';
import './styles/global.css';
import App from './App.jsx';
import { theme, site } from './data/content.js';

const r = document.documentElement.style;
r.setProperty('--bg', theme.bg);
r.setProperty('--red', theme.red);
r.setProperty('--red2', theme.red2);
document.title = site.title;

createRoot(document.getElementById('root')).render(<App />);
