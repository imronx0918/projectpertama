/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.tsx', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        cream: '#FDFBF7',
        lavender: '#F4F4F9',
        blush: '#FFD1DC',
        sky: '#AEC6CF',
        rose: { DEFAULT: '#F48FB1', deep: '#E8618C' },
        lilac: '#CDB4DB',
        mint: { DEFAULT: '#9ED9C3', deep: '#5CC3A0' },
        ink: { DEFAULT: '#3B3F5C', soft: '#7A7F9A', faint: '#A7A9BE' },
      },
      fontFamily: {
        nunito: ['Nunito_400Regular'],
        'nunito-semibold': ['Nunito_600SemiBold'],
        'nunito-bold': ['Nunito_700Bold'],
        'nunito-black': ['Nunito_800ExtraBold'],
        script: ['DancingScript_700Bold'],
      },
      borderRadius: { '4xl': '2rem', '5xl': '2.5rem' },
    },
  },
  plugins: [],
};
