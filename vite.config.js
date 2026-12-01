import { defineConfig } from "vite";
import { resolve } from "node:path";
import { readdirSync } from "node:fs";
import tailwindcss from "tailwindcss";
import autoprefixer from "autoprefixer";

// Cada .html dentro de src/ vira uma página do app
const paginas = Object.fromEntries(
  readdirSync("src")
    .filter((arquivo) => arquivo.endsWith(".html"))
    .map((arquivo) => [arquivo.replace(".html", ""), resolve("src", arquivo)])
);

export default defineConfig({
  root: "src",
  publicDir: "../public", // imagens (img/...) são copiadas como estão
  base: "./", // caminhos relativos: funcionam dentro do APK
  css: {
    postcss: { plugins: [tailwindcss(resolve("tailwind.config.js")), autoprefixer()] },
  },
  build: {
    outDir: "../dist", // é a pasta que o Capacitor copia para o Android (webDir)
    emptyOutDir: true,
    rollupOptions: { input: paginas },
  },
  server: { port: 5173 },
});
