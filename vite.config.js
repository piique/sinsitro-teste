import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Frontend-only. Nenhum proxy/backend configurado de propósito:
// toda a "API" vive em src/services/* (mocks assíncronos).
export default defineConfig(({ command }) => ({
  // Em produção o app é servido em https://piique.github.io/sinsitro-teste/,
  // então os assets precisam desse prefixo. Em dev continua na raiz.
  base: command === 'build' ? '/sinsitro-teste/' : '/',
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
  },
}))
