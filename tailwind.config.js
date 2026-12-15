/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: { 50: '#f4f6f8', 100: '#e4e9ee', 200: '#c9d2dc', 300: '#a3b0bf', 500: '#5b6b7e', 700: '#2f3b4a', 900: '#141c26' },
        brand: { 50: '#eaf4f3', 100: '#cfe7e4', 500: '#1f8a80', 600: '#16716a', 700: '#115b55' },
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
