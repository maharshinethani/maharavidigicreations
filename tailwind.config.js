/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        midnight: {
          DEFAULT: '#090B18',
          deep: '#020617',
          surface: '#171A45',
        },
        royal: {
          DEFAULT: '#292A68',
          deep: '#1E1F52',
        },
        indigo: {
          DEFAULT: '#4A3478',
          bright: '#4A3478',
        },
        violet: {
          DEFAULT: '#6F68D8',
        },
        cyan: {
          accent: '#38BDF8',
        },
        lavender: {
          soft: '#A8A6F5',
        },
        coolwhite: {
          DEFAULT: '#F1F0FF',
        },
        muted: {
          text: '#A6A6C5',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'radial-hero': 'radial-gradient(ellipse at 50% 0%, rgba(56,189,248,0.08), transparent 60%)',
      },
    },
  },
  plugins: [],
};
