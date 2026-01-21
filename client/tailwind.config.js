/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: '#1E40AF', // Biru Tua (Mirip Logo Blue biasanya)
        accent: '#FBBF24', // Kuning Emas (Complementary)
        secondary: '#F3F4F6', // Abu-abu muda
        dark: '#1F2937',
      }
    },
  },
  plugins: [],
}