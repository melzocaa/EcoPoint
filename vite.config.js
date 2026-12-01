import { defineConfig } from 'vite';
import { resolve } from 'path';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';

export default defineConfig({
  root: 'src',
  publicDir: '../public',
  base: './',
  css: {
    postcss: {
      plugins: [
        tailwindcss(resolve(__dirname, 'tailwind.config.js')),
        autoprefixer(),
      ],
    },
  },
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'src/index.html'),
        detalhes: resolve(__dirname, 'src/detalhes.html'),
        favoritos: resolve(__dirname, 'src/favoritos.html'),
        login: resolve(__dirname, 'src/login.html'),
        mapa: resolve(__dirname, 'src/mapa.html'),
        perfil: resolve(__dirname, 'src/perfil.html'),
        reciclagem: resolve(__dirname, 'src/reciclagem.html'),
        sobre: resolve(__dirname, 'src/sobre.html'),
      },
    },
  },
});