import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eefcfb",
          100: "#d4f6f4",
          200: "#aeebe9",
          300: "#77dbd9",
          400: "#39c2c1",
          500: "#1ea6a6",
          600: "#15848a",
          700: "#156a70",
          800: "#16545b",
          900: "#16474d",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
