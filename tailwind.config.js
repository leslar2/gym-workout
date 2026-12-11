/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        lime: {
          DEFAULT: '#C6FF00',
          50: '#F7FFE0',
          300: '#DBFF66',
          400: '#D0FF33',
          500: '#C6FF00',
          600: '#A3D600',
          700: '#7FA600',
        },
        ink: {
          950: '#070707',
          900: '#0B0B0B',
          850: '#101010',
          800: '#141414',
          750: '#191919',
          700: '#1F1F1F',
          600: '#2A2A2A',
          500: '#3A3A3A',
        },
      },
      fontFamily: {
        display: ['Oswald', 'Impact', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(198,255,0,0.35), 0 10px 40px -10px rgba(198,255,0,0.35)',
        card: '0 1px 0 0 rgba(255,255,255,0.04) inset, 0 20px 40px -20px rgba(0,0,0,0.8)',
      },
      keyframes: {
        pulseRing: {
          '0%': { transform: 'scale(0.9)', opacity: '0.7' },
          '100%': { transform: 'scale(1.6)', opacity: '0' },
        },
      },
      animation: {
        pulseRing: 'pulseRing 1.8s ease-out infinite',
      },
    },
  },
  plugins: [],
};
