/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Nunito', 'system-ui', 'sans-serif'],
        display: ['Fredoka', 'Nunito', 'system-ui', 'sans-serif'],
        mono: ['DM Mono', 'ui-monospace', 'monospace'],
        hand: ['Caveat', 'cursive'],
      },
      // Dark space palette: deep indigo surfaces, light ink, neon pastel accents.
      colors: {
        cream: { DEFAULT: '#FFF8EE', 100: '#1B1642', 200: '#2A2260' },
        paper: '#141036',
        ink: { DEFAULT: '#EDE9FF', soft: '#C4BEE0', mute: '#9992BD' },
        lav: { 100: '#1D1748', 200: '#3A2D82', DEFAULT: '#B9A5F0', 400: '#A58BE8', 600: '#B9A1FF', 700: '#9B7BFF' },
        peach: { 100: '#2B1C33', DEFAULT: '#4A2B3A', 400: '#FFA879' },
        blush: { 100: '#2E1A38', DEFAULT: '#5A2A4A', 400: '#FF8FAD' },
        mint: { 100: '#12302F', DEFAULT: '#164A45', 500: '#52C49B', 700: '#7BE0BC' },
        sky: { 100: '#10283F', DEFAULT: '#16405E' },
      },
      // Outlines are a soft violet instead of the old charcoal.
      borderColor: { ink: { DEFAULT: '#7D6BC4' } },
      boxShadow: {
        pop: '3px 3px 0 rgba(165, 139, 232, .5)',
        'pop-lg': '5px 5px 0 rgba(165, 139, 232, .5)',
        'pop-lav': '3px 3px 0 rgba(165, 139, 232, .5)',
        'pop-lav-lg': '5px 5px 0 rgba(165, 139, 232, .5)',
        soft: '0 14px 34px -16px rgba(0, 0, 0, .6)',
      },
      borderRadius: { blob: '2rem 2.4rem 2rem 2.6rem' },
    },
  },
  plugins: [],
}
