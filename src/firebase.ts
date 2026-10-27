import projectConfig from './firebase-config.json';
import {initializeApp,getApps} from 'firebase/app';
import {getAuth,connectAuthEmulator} from 'firebase/auth';
import {initializeFirestore,memoryLocalCache,connectFirestoreEmulator} from 'firebase/firestore';
const emulator=import.meta.env.DEV&&import.meta.env.VITE_USE_EMULATORS==='true';
const config={apiKey:import.meta.env.VITE_FIREBASE_API_KEY||(emulator?'demo-key':projectConfig.apiKey),authDomain:import.meta.env.VITE_FIREBASE_AUTH_DOMAIN||(emulator?'demo-gather-rules.firebaseapp.com':projectConfig.authDomain),projectId:import.meta.env.VITE_FIREBASE_PROJECT_ID||(emulator?'demo-gather-rules':projectConfig.projectId),appId:import.meta.env.VITE_FIREBASE_APP_ID||(emulator?'demo-app':projectConfig.appId)};
export const configured=Object.values(config).every(Boolean);
const app=configured?(getApps()[0]||initializeApp(config)):null;
export const auth=app?getAuth(app):null;
// Keep guest lists and RSVP data in memory, not a shared device's persistent cache.
export const db=app?initializeFirestore(app,{localCache:memoryLocalCache()}):null;
if(emulator&&auth&&db){connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});connectFirestoreEmulator(db,'127.0.0.1',8080);}
