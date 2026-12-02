/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./ui.tsx"
  ],
  theme: {
    extend: {
      colors: {
        'clean-slate': '#F0F4F8',
        'energy-orange': '#FF6B35',
        'royal-indigo': '#4361EE',
        'neon-mint': '#00F5D4',
      },
      fontFamily: {
        'sans': ['System'],
      },
    },
  },
  plugins: [],
}
