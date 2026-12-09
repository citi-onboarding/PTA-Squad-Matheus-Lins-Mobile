const tokens = require("./src/styles/tokens.json");

/** A `tokens.typography` role as a Tailwind font size with its line height. */
const textSize = (role) => {
  const { fontSize, lineHeight } = tokens.typography[role];
  return [fontSize, { lineHeight }];
};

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
        // Midnight Radiance 2 (design D5): titles and numbers.
        display: ["BricolageGrotesque_800ExtraBold"],
        "display-bold": ["BricolageGrotesque_700Bold"],
        numeric: ["Inter_800ExtraBold"],
        bold: ["Inter_700Bold"],
      },
      // Midnight Radiance 2 mobile sizes, read from the tokens (R6).
      fontSize: {
        "display-mobile": textSize("display-mobile"),
        kpi: textSize("kpi-value"),
        caption: textSize("caption"),
      },
      spacing: tokens.spacing,
      borderRadius: tokens.radius,
    },
  },
  plugins: [],
};
