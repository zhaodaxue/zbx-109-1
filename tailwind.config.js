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
        rust: {
          50: "#FAF5F0",
          100: "#F2E3D1",
          200: "#E4C3A1",
          300: "#D4A06F",
          400: "#C57F45",
          500: "#8B4513",
          600: "#7A3D11",
          700: "#66330E",
          800: "#52290B",
          900: "#3D1F08",
        },
        industrial: {
          50: "#F5F5F5",
          100: "#E5E5E5",
          200: "#CCCCCC",
          300: "#999999",
          400: "#666666",
          500: "#2D2D2D",
          600: "#262626",
          700: "#1F1F1F",
          800: "#181818",
          900: "#0D0D0D",
        },
        patina: {
          400: "#6B8E5A",
          500: "#4A6741",
          600: "#3C5235",
        },
        parchment: {
          50: "#FBF8F3",
          100: "#F5F0E8",
          200: "#EDE3D1",
        },
        brass: {
          300: "#D4AF6A",
          400: "#C9A24F",
          500: "#B0883A",
        },
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', '"Source Han Serif SC"', '"思源宋体"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', '"Consolas"', 'monospace'],
      },
      backgroundImage: {
        'grain': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.05'/%3E%3C/svg%3E\")",
        'metal': "linear-gradient(180deg, #3D3D3D 0%, #2D2D2D 50%, #1F1F1F 100%)",
        'brass-plate': "linear-gradient(135deg, #D4AF6A 0%, #C9A24F 50%, #B0883A 100%)",
      },
      boxShadow: {
        'industrial': "0 2px 0 rgba(0,0,0,0.3), 0 4px 12px rgba(0,0,0,0.15)",
        'card': "0 1px 0 rgba(255,255,255,0.8) inset, 0 2px 8px rgba(139,69,19,0.12)",
        'inset': "inset 0 2px 4px rgba(0,0,0,0.08)",
      },
      animation: {
        'slide-up': "slideUp 0.3s ease-out",
        'shake': "shake 0.4s ease-in-out",
        'fade-in': "fadeIn 0.4s ease-out",
        'blink': "blink 1s ease-in-out infinite",
      },
      keyframes: {
        slideUp: {
          '0%': { transform: 'translateY(24px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-6px)' },
          '75%': { transform: 'translateX(6px)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.4' },
        },
      },
    },
  },
  plugins: [],
};
