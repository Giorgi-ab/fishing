/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [require("nativewind/preset")],
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        river: "#0f766e",
        ink: "#10201f",
        mist: "#ecfdf5",
        clay: "#b45309",
        lake: "#0ea5e9"
      }
    }
  },
  plugins: []
};
