/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./context/**/*.{js,jsx}",
    "./lib/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Light & airy palette
        surface: {
          DEFAULT: "#ffffff",
          muted: "#f7f9fc",
          subtle: "#f1f4f9",
        },
        ink: {
          DEFAULT: "#0f172a", // slate-900
          soft: "#334155", // slate-700
          mute: "#64748b", // slate-500
          faint: "#94a3b8", // slate-400
        },
        line: {
          DEFAULT: "#e2e8f0", // slate-200
          soft: "#eef2f7",
        },
        brand: {
          50: "#eef7ff",
          100: "#d9ecff",
          200: "#b8dcff",
          300: "#86c4ff",
          400: "#4ea4ff",
          500: "#2986ff",
          600: "#1b6cea",
          700: "#1856c0",
          800: "#1a4a99",
          900: "#1c4079",
        },
        accent: {
          50: "#ecfdf5",
          100: "#d1fae5",
          200: "#a7f3d0",
          300: "#6ee7b7",
          400: "#34d399",
          500: "#10b981",
          600: "#059669",
          700: "#047857",
        },
        warn: {
          50: "#fffbeb",
          100: "#fef3c7",
          400: "#fbbf24",
          500: "#f59e0b",
          600: "#d97706",
        },
        danger: {
          50: "#fef2f2",
          100: "#fee2e2",
          400: "#f87171",
          500: "#ef4444",
          600: "#dc2626",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 16px rgba(15, 23, 42, 0.04)",
        card: "0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px rgba(15, 23, 42, 0.05)",
        pop: "0 12px 32px rgba(15, 23, 42, 0.10)",
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.125rem",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: 0, transform: "translateY(4px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        "slide-in-right": {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.18s ease-out",
        "slide-in-right": "slide-in-right 0.24s ease-out",
      },
    },
  },
  plugins: [],
};
