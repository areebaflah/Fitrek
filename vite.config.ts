import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
export default defineConfig({base:'./',plugins:[react(),tailwindcss(),VitePWA({registerType:'prompt',includeAssets:['icons/apple.png'],manifest:{id:'./',name:'FitTrack – Gym Management',short_name:'FitTrack',description:'Gym attendance and membership management',start_url:'./',scope:'./',display:'standalone',theme_color:'#0D1117',background_color:'#0D1117',icons:[{src:'icons/icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},{src:'icons/icon-512.png',sizes:'512x512',type:'image/png',purpose:'any'},{src:'icons/maskable.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]},workbox:{globPatterns:['**/*.{js,css,html,png,svg,ico}'],navigateFallback:'index.html',navigateFallbackDenylist:[/\/api\//],cleanupOutdatedCaches:true}})],server:{proxy:{'/api':{target:'http://127.0.0.1:8787',changeOrigin:true}}}});
