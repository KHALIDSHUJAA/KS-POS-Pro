/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: { cairo: ['Cairo', 'sans-serif'] },
      colors: {
        pos: {
          bg:      '#0b0d14',
          surface: '#13151f',
          card:    '#1a1d2e',
          border:  '#252840',
          accent:  '#6366f1',
          accentH: '#818cf8',
          green:   '#10b981',
          red:     '#ef4444',
          amber:   '#f59e0b',
          text:    '#e2e8f0',
          muted:   '#64748b',
        }
      }
    }
  },
  plugins: [],
}
