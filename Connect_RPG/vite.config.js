import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'url'
import { dirname, resolve } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": resolve(__dirname, "./src"),
    },
  },
  define: {
    global: 'window',
  },
  server: {
    port: 5173,
  },
  // Testes do frontend (os do backend rodam com node:test em backend/)
  test: {
    include: ["src/**/*.test.{js,jsx}"],
  },
})