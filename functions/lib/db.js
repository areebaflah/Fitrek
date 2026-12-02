import { initializeApp, getApps, cert, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
export function services(){
 if(!getApps().length){const projectId=process.env.FIREBASE_PROJECT_ID||process.env.GCLOUD_PROJECT;const emulator=!!process.env.FIRESTORE_EMULATOR_HOST;if(emulator!==!!process.env.FIREBASE_AUTH_EMULATOR_HOST)throw new Error('Configure both emulators or neither.');if(emulator&&projectId!=='demo-fittrack')throw new Error('Emulators must use demo-fittrack.');const raw=process.env.FIREBASE_SERVICE_ACCOUNT;initializeApp({...(projectId?{projectId}:{}),...(emulator?{}:{credential:raw?cert(JSON.parse(raw)):applicationDefault()})});}
 return {db:getFirestore(),auth:getAuth()};
}
export const GYM='main';
export const defaults={gymId:GYM,gymName:'FitTrack Gym',address:'',phoneNumber:'',email:'',currency:'LKR',timezone:'Asia/Colombo',defaultDailyFee:50000,defaultMonthlyFee:500000,qrValiditySeconds:60,blockOverdue:false};
export const stamp=()=>new Date().toISOString();
export const rows=s=>s.docs.map(d=>({...d.data(),id:d.id}));
export async function settings(db){return {...defaults,...(await db.collection('gyms').doc(GYM).get()).data()};}
