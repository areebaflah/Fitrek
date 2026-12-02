import {initializeApp} from 'firebase/app';
import {getAuth,connectAuthEmulator} from 'firebase/auth';
const emulator=import.meta.env.VITE_USE_EMULATORS==='true';
const config={apiKey:import.meta.env.VITE_FIREBASE_API_KEY||(emulator?'demo-key':'missing-key'),authDomain:import.meta.env.VITE_FIREBASE_AUTH_DOMAIN||(emulator?'demo-fittrack.firebaseapp.com':'missing.firebaseapp.com'),projectId:import.meta.env.VITE_FIREBASE_PROJECT_ID||(emulator?'demo-fittrack':'missing'),appId:import.meta.env.VITE_FIREBASE_APP_ID||(emulator?'demo-app':'missing')};
export const configured=emulator||!!(import.meta.env.VITE_FIREBASE_API_KEY&&import.meta.env.VITE_FIREBASE_PROJECT_ID);
export const auth=getAuth(initializeApp(config));
if(emulator)connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});
export async function api<T>(action:string,params:Record<string,unknown>={}):Promise<T>{if(!navigator.onLine)throw new Error('You are offline. Connect to the internet and try again.');const u=auth.currentUser;if(!u)throw new Error('Please sign in.');const token=await u.getIdToken();const res=await fetch(import.meta.env.VITE_API_URL||'/api/gym',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action,...params}),cache:'no-store'});let body;try{body=await res.json()}catch{throw new Error('API not reachable. Check the backend configuration.')}if(!res.ok)throw new Error(body.error||'Operation failed.');return body as T;}
