import type { Config } from "tailwindcss";

// Palette ICONU Drougri : bleu principal #0F62FE, blanc, gris clair.
// Mode sombre piloté par la classe "dark" sur <html>.
const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/app/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#eef4ff",
          100: "#dbe7ff",
          200: "#b6cfff",
          300: "#84acff",
          400: "#4f82ff",
          500: "#0f62fe", // bleu principal
          600: "#0b4fd1",
          700: "#0a3fa8",
          800: "#0a3486",
          900: "#0b2d6e",
        },
        surface: {
          light: "#FFFFFF",
          muted: "#F4F6F9",
          border: "#E5E9F0",
        },
        dark: {
          bg: "#0B1220",
          surface: "#111A2C",
          border: "#1F2A3D",
        },
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.25rem",
      },
      boxShadow: {
        soft: "0 1px 2px 0 rgba(16, 24, 40, 0.05), 0 1px 3px 0 rgba(16, 24, 40, 0.06)",
        card: "0 2px 8px -2px rgba(16, 24, 40, 0.08), 0 4px 16px -4px rgba(16, 24, 40, 0.06)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      keyframes: {
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        "slide-up": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.2s ease-out",
        "slide-up": "slide-up 0.25s ease-out",
      },
    },
  },
  plugins: [],
};

export default config;
