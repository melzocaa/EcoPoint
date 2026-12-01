import { resolve } from 'path';

// Configuração do Tailwind (cores e fonte do EcoPoint)
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    resolve(__dirname, "src/**/*.{html,js}"),
  ],
  theme: {
    extend: {
      colors: {
        eco: {
          escuro: "#174D35",
          DEFAULT: "#2E8B57",
          claro: "#A8D5A2",
          suave: "#DCEFD8",
        },
        bege: "#F5F3E9",
        creme: "#FBFAF2",
        tinta: "#14261C",
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        suave: "0 8px 24px -12px rgba(23, 77, 53, 0.18)",
        cartao: "0 2px 10px -4px rgba(23, 77, 53, 0.12)",
      },
    },
  },
};