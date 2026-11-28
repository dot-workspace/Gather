import {createRoot} from 'react-dom/client';
import App from './App';
import './styles.css';
import {defineAppSwitcher} from '@dot-workspace/app-switcher';
defineAppSwitcher();
createRoot(document.getElementById('root')!).render(<App/>);
