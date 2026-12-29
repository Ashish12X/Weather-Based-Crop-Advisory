/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F6F7F2',
        surface: '#FFFFFF',
        subtle: '#EFF2EC',
        border: '#E1E5DC',
        ink: {
          DEFAULT: '#1B241E',
          muted: '#536157',
          soft: '#7A887E',
        },
        brand: {
          50: '#EEF5F0',
          100: '#D6E8DC',
          200: '#B0D2BC',
          300: '#7FB493',
          400: '#4F946A',
          500: '#2E774D',
          600: '#1B5E3A',
          700: '#154B2E',
          800: '#103B24',
          900: '#0B2A1A',
        },
        earth: {
          50: '#FBF7F0',
          100: '#F3E9D8',
          200: '#E5D0AE',
          500: '#9A6B2F',
          600: '#7C5422',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(20, 32, 24, 0.04), 0 4px 14px rgba(20, 32, 24, 0.03)',
        soft: '0 2px 10px rgba(20, 32, 24, 0.06)',
        modal: '0 20px 50px rgba(15, 25, 19, 0.16)',
      },
    },
  },
  plugins: [],
};
