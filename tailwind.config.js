/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,mdx}", "./components/**/*.{js,jsx,mdx}"],
  theme: {
    extend: {
      // Eleventa Studio palette (source of truth: CLAUDE.md)
      colors: {
        cream: "#FFFCEF",
        burgundy: "#80011F",
        ink: "#111111",
        coral: "#FF8484",
      },
      transitionDuration: {
        900: "900ms",
        1400: "1400ms",
      },
      transitionTimingFunction: {
        entrance: "cubic-bezier(0.16, 1, 0.3, 1)",
        overlay: "cubic-bezier(0.76, 0, 0.24, 1)",
      },
    },
  },
  plugins: [],
};
