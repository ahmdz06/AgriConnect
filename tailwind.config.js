/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./public/index.html",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        agri: {
          green: "#16a34a",
          dark: "#065f46",
          light: "#bbf7d0"
        }
      }
    }
  },
  plugins: []
};

