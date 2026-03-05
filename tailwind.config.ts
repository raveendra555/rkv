import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        luxury: {
          red: {
            50:  "#fff0f0",
            100: "#ffe0e0",
            200: "#ffc5c5",
            300: "#ff9b9b",
            400: "#ff6262",
            500: "#ff2929",
            600: "#ed1515",
            700: "#c80d0d",
            800: "#a50f0f",
            900: "#891414",
            950: "#4b0404",
          },
          black: "#0a0a0a",
          charcoal: "#1a1a1a",
          dark: "#111111",
          gray: "#2d2d2d",
        },
        primary: {
          DEFAULT: "#c80d0d",
          foreground: "#ffffff",
        },
        background: "#ffffff",
        foreground: "#0a0a0a",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-playfair)", "Georgia", "serif"],
      },
      animation: {
        "fade-in": "fadeIn 0.3s ease-in-out",
        "slide-up": "slideUp 0.4s ease-out",
        shimmer: "shimmer 2s infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { transform: "translateY(20px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      boxShadow: {
        luxury: "0 4px 24px rgba(200, 13, 13, 0.15)",
        card: "0 2px 16px rgba(0, 0, 0, 0.08)",
        "card-hover": "0 8px 32px rgba(0, 0, 0, 0.16)",
      },
    },
  },
  plugins: [],
};

export default config;
