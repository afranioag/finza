/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          950: '#0a1628',
          900: '#0f1f3d',
          800: '#162a52',
          700: '#1a3566',
          600: '#1d3f7a',
          500: '#1A56DB',
          400: '#3b72f0',
          300: '#6b9af5',
          200: '#a8c4fa',
          100: '#dce8fd',
          50:  '#eff6ff',
        },
        success: {
          600: '#15803d',
          500: '#16a34a',
          400: '#22c55e',
          100: '#dcfce7',
          50:  '#f0fdf4',
        },
        danger: {
          600: '#dc2626',
          500: '#ef4444',
          400: '#f87171',
          100: '#fee2e2',
          50:  '#fef2f2',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
