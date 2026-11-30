const tokens = require("./src/styles/tokens.json");

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        ...tokens.colors,
        background: tokens.colors.canvas,
        ink: {
          DEFAULT: tokens.colors.text,
          muted: tokens.colors["text-secondary"],
        },
        danger: tokens.colors.error,
      },
      fontFamily: {
        sans: ["Inter_400Regular"],
        medium: ["Inter_500Medium"],
        semibold: ["Inter_600SemiBold"],
        heading: ["Manrope_600SemiBold"],
        title: ["Manrope_700Bold"],
      },
      spacing: tokens.spacing,
      borderRadius: tokens.radius,
    },
  },
  plugins: [],
};
