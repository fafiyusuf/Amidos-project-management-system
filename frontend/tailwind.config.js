/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#ECF2FA",
        paper: "#0A2036",
        paper2: "#0F2C48",
        surface: "#123A5C",
        surfaceHover: "#16456C",
        line: "#25507A",
        amber: "#F2A93B",
        teal: "#3ECFC0",
        slate2: "#8FA8C4",
        rust: "#FF6B52",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      backgroundImage: {
        grid: "linear-gradient(to right, #ffffff0a 1px, transparent 1px), linear-gradient(to bottom, #ffffff0a 1px, transparent 1px)",
      },
      backgroundSize: {
        grid: "28px 28px",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(242,169,59,0.15), 0 8px 24px -8px rgba(0,0,0,0.5)",
        card: "0 1px 2px rgba(0,0,0,0.3), 0 8px 20px -12px rgba(0,0,0,0.6)",
      },
    },
  },
  plugins: [],
};
