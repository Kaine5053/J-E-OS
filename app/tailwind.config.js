/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0D0A0F',
        surface: '#161019',
        'surface-2': '#1E1520',
        line: '#2A1E2E',
        crimson: '#8E2A3C',
        'crimson-bright': '#C24358',
        amber: '#D89A5B',
        rosegold: '#C8907E',
        success: '#5FA97F',
        muted: '#9A8AA0',
        cream: '#F2E9E4',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
      },
      boxShadow: {
        glow: '0 0 40px rgba(142, 42, 60, 0.15)',
        card: '0 4px 24px rgba(0, 0, 0, 0.35)',
      },
    },
  },
  plugins: [],
}
