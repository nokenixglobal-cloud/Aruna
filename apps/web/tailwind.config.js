//============================================
// D:\aruna\apps\web\tailwind.config.js
//============================================

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",

content: [
  "./app/**/*.{js,ts,jsx,tsx}",
  "!./app/admin/components/admin-notification-sound.ts",
  "./components/**/*.{js,ts,jsx,tsx}",
  "./shared/**/*.{js,ts,jsx,tsx}",
  "./pages/**/*.{js,ts,jsx,tsx}",
],

  theme: {
    extend: {
      colors: {
        turquoise: "#06a1c8ff",
      },

      // ============================
      // 📐 SPACING SCALE (ARUNA)
      // ============================
      spacing: {
        // header & subheader related
        "13": "52px",   // mepet tapi aman
        "14": "56px",   // ideal dashboard
        "15": "60px",   // sweet spot (recommended)
        "16": "64px",   // lega
        "18": "72px",   // sangat lega

        // layout besar
        "20": "80px",
        "24": "96px",
        "28": "112px",
      },

      // ============================
      // ✨ ANIMASI PALING AMAN
      // ============================
      keyframes: {
        papuaWave: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },

      animation: {
        papuaWave: "papuaWave 12s linear infinite",
      },
    },
  },

  plugins: [],
};
