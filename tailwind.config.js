/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        deep: {
          50: "#f0f5ff",
          100: "#d9e4ff",
          200: "#b3c8ff",
          300: "#7ea4ff",
          400: "#4e78f5",
          500: "#2a4fd6",
          600: "#1a36a8",
          700: "#14287a",
          800: "#0A2342",
          900: "#07182e",
          950: "#040e1c",
        },
        accent: {
          success: "#20C997",
          warning: "#FF922B",
          danger: "#FF4757",
          info: "#38BDF8",
          purple: "#A855F7",
        },
        crowd: {
          low: "#20C997",
          medium: "#FACC15",
          high: "#FF922B",
          extreme: "#FF4757",
        },
      },
      fontFamily: {
        display: ['"Chakra Petch"', '"Noto Sans SC"', "system-ui", "sans-serif"],
        sans: ['"Noto Sans SC"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      boxShadow: {
        glow: "0 0 20px rgba(32, 201, 151, 0.15)",
        "glow-danger": "0 0 25px rgba(255, 71, 87, 0.3)",
        "glow-warning": "0 0 20px rgba(255, 146, 43, 0.25)",
        "glow-info": "0 0 20px rgba(56, 189, 248, 0.2)",
        card: "0 4px 24px -8px rgba(0,0,0,0.5)",
        inset: "inset 0 1px 0 rgba(255,255,255,0.05)",
      },
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(rgba(32,201,151,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(32,201,151,0.04) 1px, transparent 1px)",
        "radial-glow":
          "radial-gradient(circle at 50% 0%, rgba(32,201,151,0.12) 0%, transparent 50%)",
      },
      backgroundSize: {
        grid: "24px 24px",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        blink: "blink 1s step-start 3",
        "slide-in-right": "slideInRight 0.4s ease-out",
        shimmer: "shimmer 2s linear infinite",
        float: "float 6s ease-in-out infinite",
      },
      keyframes: {
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.3" },
        },
        slideInRight: {
          "0%": { transform: "translateX(20px)", opacity: "0" },
          "100%": { transform: "translateX(0)", opacity: "1" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-1000px 0" },
          "100%": { backgroundPosition: "1000px 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
      },
    },
  },
  plugins: [],
};
