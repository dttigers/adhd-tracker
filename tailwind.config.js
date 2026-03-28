/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Earth-tone dark palette
        surface: {
          base: "#1A1612",     // Deepest background — dark warm brown
          raised: "#2A2219",   // Card surface
          overlay: "#362D20",  // Modal / floating surface
        },
        accent: {
          primary: "#C8956C",  // Warm terracotta — primary CTAs
          secondary: "#A07850", // Muted amber — secondary
          soft: "#E8C9A0",     // Soft cream — highlight text
        },
        text: {
          primary: "#F5EDD8",  // Warm off-white
          secondary: "#B8A898", // Muted warm grey
          muted: "#7A6A5A",    // Disabled / tertiary
        },
        status: {
          calm: "#7BAF8A",     // Soft green — positive states
          gentle: "#8FA8C8",   // Soft blue — neutral info
        },
      },
      fontFamily: {
        sans: ["Nunito_400Regular", "sans-serif"],
        "sans-medium": ["Nunito_500Medium", "sans-serif"],
        "sans-semibold": ["Nunito_600SemiBold", "sans-serif"],
        "sans-bold": ["Nunito_700Bold", "sans-serif"],
        heading: ["DMSans_500Medium", "sans-serif"],
        "heading-bold": ["DMSans_700Bold", "sans-serif"],
      },
      borderRadius: {
        soft: "12px",
        card: "16px",
        pill: "999px",
      },
    },
  },
  plugins: [],
};
