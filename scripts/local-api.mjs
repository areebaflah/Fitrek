import {createServer} from 'node:http';
import {handler} from '../functions/lib/http.js';
process.env.ALLOWED_ORIGINS=[process.env.ALLOWED_ORIGINS,'http://localhost:5173','http://127.0.0.1:5173'].filter(Boolean).join(',');
createServer(async(req,res)=>{if(req.url!=='/api/gym'){res.statusCode=404;return res.end();}try{let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>65536){res.statusCode=413;return res.end();}}req.body=raw?JSON.parse(raw):undefined;await handler(req,res);}catch{res.statusCode=400;res.end('Invalid request');}}).listen(8787,'127.0.0.1',()=>console.log('FitTrack API listening on http://127.0.0.1:8787'));
