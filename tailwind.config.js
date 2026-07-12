/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    // Exact type scale — nothing in between (spec §3).
    fontSize: {
      xs: ['12px', { lineHeight: '1.5' }],
      sm: ['14px', { lineHeight: '1.5' }],
      base: ['16px', { lineHeight: '1.6' }],
      lg: ['20px', { lineHeight: '1.5' }],
      xl: ['28px', { lineHeight: '1.3' }],
      '2xl': ['40px', { lineHeight: '1.15' }],
      '3xl': ['64px', { lineHeight: '1.05' }],
    },
    extend: {
      colors: {
        midnight: '#0B0A1F', // deep night sky — page background
        velvet: '#1C1233', // secondary night, for depth layers
        rosewood: '#6E1F35', // deep rose — headings, ink accents
        blush: '#E8A9B8', // soft pink — doodles, hearts, highlights
        parchment: '#F3E7D8', // aged paper — cards, tape, notes
        starlight: '#FFF4D6', // warm star glow — stars, moon, glints
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'serif'],
        hand: ['Caveat', 'cursive'],
        body: ['Karla', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
