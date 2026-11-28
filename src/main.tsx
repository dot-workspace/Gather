import {createRoot} from 'react-dom/client';
import App from './App';
import './styles.css';
import {defineAskDobal} from '@dot-workspace/ask-dobal';
defineAskDobal();
createRoot(document.getElementById('root')!).render(<App/>);
