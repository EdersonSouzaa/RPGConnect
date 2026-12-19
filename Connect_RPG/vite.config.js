import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'url'
import { dirname, resolve } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Content-Security-Policy da versão publicada (npm run build). Não vale no `npm run dev`, porque o
// Vite de desenvolvimento injeta scripts inline para o recarregamento automático.
// Cada origem externa listada é usada de fato pelo site (fontes, mapa, rotas, avatares, D&D 5e API).
function cspProducao() {
  return {
    name: 'csp-producao',
    apply: 'build',
    transformIndexHtml(html) {
      const api = process.env.VITE_API_URL || 'http://localhost:8080'
      const ws = api.replace(/^http/, 'ws')
      const politica = [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com", // atributos style do React e do Leaflet
        "font-src 'self' https://fonts.gstatic.com",
        "img-src 'self' data: blob: https://ui-avatars.com https://tile.openstreetmap.org https://*.tile.openstreetmap.org https://i.imgur.com https://lh3.googleusercontent.com",
        `connect-src 'self' ${api} ${ws} https://www.dnd5eapi.co https://router.project-osrm.org`,
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ].join('; ')
      return html.replace('<head>', `<head>\n    <meta http-equiv="Content-Security-Policy" content="${politica}">`)
    },
  }
}

export default defineConfig({
  plugins: [react(), cspProducao()],
  resolve: {
    alias: {
      "@": resolve(__dirname, "./src"),
      // Regras compartilhadas com o backend (pasta Connect_RPG/shared)
      "@shared": resolve(__dirname, "./shared"),
    },
  },
  define: {
    global: 'window',
  },
  server: {
    port: 5173,
    host: true, // aceita acesso de outros aparelhos da rede local (o endereço aparece como Network no terminal)
  },
  // Testes do frontend (os do backend rodam com node:test em backend/)
  test: {
    include: ["src/**/*.test.{js,jsx}", "shared/**/*.test.js"],
  },
})