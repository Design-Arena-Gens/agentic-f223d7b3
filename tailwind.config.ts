import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./lib/**/*.{js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        dusk: {
          50: "#fdf4f3",
          100: "#fbe8e3",
          200: "#f5cfc5",
          300: "#efa5a0",
          400: "#e1757a",
          500: "#cb4c5c",
          600: "#ad304f",
          700: "#8c2343",
          800: "#6c1d37",
          900: "#571a30"
        }
      },
      fontFamily: {
        display: ["Cinzel", "serif"],
        body: ["Inter", "system-ui", "sans-serif"]
      },
      backgroundImage: {
        "sunset-gradient": "linear-gradient(135deg, rgba(203,76,92,0.85), rgba(68,21,54,0.95))"
      }
    }
  },
  plugins: []
};

export default config;
