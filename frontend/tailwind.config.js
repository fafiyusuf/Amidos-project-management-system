/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#141B2E",
        paper: "#FAF8F3",
        paper2: "#F2EFE6",
        line: "#DAD4C4",
        amber: {
          DEFAULT: "#E8871E",
          light: "#FCE4C2",
        },
        teal: {
          DEFAULT: "#2A8C82",
          light: "#D7ECE9",
        },
        slate2: {
          DEFAULT: "#5B6472",
          light: "#E7E5DE",
        },
        rust: "#C1442D",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      backgroundImage: {
        grid: "linear-gradient(to right, #00000008 1px, transparent 1px), linear-gradient(to bottom, #00000008 1px, transparent 1px)",
      },
      backgroundSize: {
        grid: "24px 24px",
      },
    },
  },
  plugins: [],
};
