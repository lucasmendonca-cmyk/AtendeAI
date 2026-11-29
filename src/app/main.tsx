import { createRoot } from 'react-dom/client';
import '../ui/styles.css';
import { applyPalette } from '../ui/theme';
import { App } from './App';

applyPalette('brisa');
createRoot(document.getElementById('root')!).render(<App />);
