/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", // <── Pastikan baris ini ada agar mendeteksi JSX lu
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}