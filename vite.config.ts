import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Versão simplificada: a app agora consome dados de /public/data/operacoes.json
// servido pelo próprio Vite. Sem necessidade de proxy, cookie, WAF.
//
// Se um dia voltar a consumir a API real da HubFi, restaure o block
// `server.proxy` da versão anterior em git.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
  },
});
