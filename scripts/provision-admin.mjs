import {randomBytes} from 'node:crypto';
import {services,defaults,GYM,stamp} from '../functions/lib/db.js';
const email=process.argv[2];if(!email||!email.includes('@'))throw new Error('Usage: npm run provision -- admin@example.com');
const {db,auth}=services();let user;try{user=await auth.getUserByEmail(email);}catch(e){if(e.code!=='auth/user-not-found')throw e;user=await auth.createUser({email,password:randomBytes(32).toString('base64url')+'Aa1!',displayName:'Gym Administrator'});}
await db.runTransaction(async t=>{const u=db.collection('users').doc(user.uid),g=db.collection('gyms').doc(GYM),[us,gs]=await Promise.all([t.get(u),t.get(g)]);if(us.exists&&us.data().role!=='admin')throw new Error('Cannot promote an existing member using bootstrap.');if(!gs.exists)t.create(g,{...defaults,email,createdAt:stamp()});t.set(u,{uid:user.uid,gymId:GYM,email,fullName:user.displayName||'Gym Administrator',role:'admin',accountStatus:'active',updatedAt:stamp()},{merge:true});});
console.log('Administrator provisioned:',email,'\nUse Forgot password to set a password, then sign in and verify your email. Emulator email links appear in emulator UI/logs.');
