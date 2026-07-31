/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'system-ui', 'sans-serif'],
        display: ['Playfair Display', 'system-ui', 'serif'],
        cursive: ['Caveat', 'cursive'],
      },
      colors: {
        // Shoponix brand palette.
        // Every `blue-*` utility already used across the app (buttons,
        // links, badges, focus rings) is remapped to the coral brand accent
        // below, so the whole storefront recolors from this one place.
        blue: {
          50: '#fef4f2',
          100: '#fde6e2',
          200: '#fbcac2',
          300: '#f7a89b',
          400: '#f58a7b',
          500: '#f26a63',
          600: '#ee5a52',
          700: '#d94840',
          800: '#b53a34',
          900: '#8f2e29',
          950: '#4c1512',
        },
        navy: {
          50: '#eef4f6',
          100: '#d7e5e9',
          200: '#aecdd5',
          300: '#7fb0bc',
          400: '#4c8b9a',
          500: '#2c6577',
          600: '#1e4a5b',
          700: '#193f4d',
          800: '#173d4c',
          900: '#122f3a',
          950: '#0b1e25',
        },
        ink: {
          950: '#0f172a',
          900: '#1e293b',
          800: '#334155',
          700: '#475569',
        },
        accent: {
          DEFAULT: '#f26a63',
          glow: '#f58a7b',
          muted: '#b53a34',
        },
        surface: {
          DEFAULT: '#ffffff',
          elevated: '#f9fafb',
        },
      },
      boxShadow: {
        soft: '0 4px 24px -4px rgba(0,0,0,0.08)',
        glow: '0 0 40px -10px rgba(242,106,99,0.35)',
        card: '0 8px 32px -8px rgba(0,0,0,0.12)',
      },
      backgroundImage: {
        'hero-mesh':
          'radial-gradient(ellipse 80% 60% at 50% -20%, rgba(242,106,99,0.14), transparent), radial-gradient(ellipse 50% 50% at 100% 0%, rgba(30,74,91,0.10), transparent)',
        'section-fade': 'linear-gradient(180deg, #ffffff 0%, #f9fafb 50%, #ffffff 100%)',
      },
      keyframes: {
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in-down': {
          '0%': { opacity: '0', transform: 'translateY(-20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in-left': {
          '0%': { opacity: '0', transform: 'translateX(-20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'fade-in-right': {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 20px rgba(242,106,99,0.5)' },
          '50%': { boxShadow: '0 0 40px rgba(242,106,99,0.8)' },
        },
      },
      animation: {
        'fade-in-up': 'fade-in-up 0.6s ease-out',
        'fade-in-down': 'fade-in-down 0.6s ease-out',
        'fade-in-left': 'fade-in-left 0.6s ease-out',
        'fade-in-right': 'fade-in-right 0.6s ease-out',
        'scale-in': 'scale-in 0.5s ease-out',
        'float': 'float 3s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
