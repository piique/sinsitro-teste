# ACME — Portal de Sinistros

Portal de abertura e acompanhamento de sinistro de celular por fotos guiadas.
Frontend-only: toda a "API" é mockada localmente (`src/services/*`, `localStorage`).

**Demo ao vivo:** https://piique.github.io/sinsitro-teste/

## Stack

- [Vite](https://vitejs.dev/) + [React 18](https://react.dev/)
- [React Router](https://reactrouter.com/) (`createHashRouter` — compatível com GitHub Pages)

## Rodando localmente

```bash
npm install
npm run dev      # http://localhost:5173
```

## Build

```bash
npm run build    # gera dist/
npm run preview  # serve o build localmente
```

## Deploy

Deploy automático no GitHub Pages via GitHub Actions (`.github/workflows/deploy.yml`)
a cada push na branch `main`.
