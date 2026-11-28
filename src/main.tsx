import {createRoot} from 'react-dom/client';
import App from './App';
import './styles.css';
import {defineAppSwitcher} from '@dot-workspace/app-switcher';
import {defineAskDobal} from '@dot-workspace/ask-dobal';
defineAppSwitcher();
defineAskDobal();
createRoot(document.getElementById('root')!).render(<App/>);
