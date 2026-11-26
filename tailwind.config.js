/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        uop: {
          navy: '#1E2E47',
          'navy-light': '#283d5e',
          'navy-dark': '#142033',
          blue: '#13408B',
          'blue-light': '#1d55b0',
          gold: '#DDAD65',
          'gold-light': '#eac68d',
          'gold-dark': '#9F6E23',
          ivory: '#F8F9FB',
          'ivory-dark': '#EAEAEA',
          charcoal: '#343434',
          'charcoal-light': '#4a4a4a',
          'charcoal-dark': '#1E2E47',
        },
        portal: {
          student: {
            primary: '#102B46',
            secondary: '#0f766e',
            accent: '#14b8a6',
            bg: '#f0fdfa',
          },
          faculty: {
            primary: '#1e1b4b',
            secondary: '#3730a3',
            accent: '#4f46e5',
            bg: '#eef2ff',
          },
          admin: {
            primary: '#102B46',
            secondary: '#334155',
            accent: '#C8A66A',
            bg: '#f8fafc',
          },
          finance: {
            primary: '#064e3b',
            secondary: '#047857',
            accent: '#10b981',
            bg: '#ecfdf5',
          },
          hod: {
            primary: '#4a0404',
            secondary: '#881337',
            accent: '#C8A66A',
            bg: '#fff1f2',
          },
          superadmin: {
            primary: '#18181b',
            secondary: '#0f172a',
            accent: '#0284c7',
            bg: '#f1f5f9',
          }
        }
      },
      fontFamily: {
        sans: ['"Manrope"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        display: ['"Montserrat"', '"Manrope"', 'sans-serif'],
        serif: ['"Montserrat"', '"Manrope"', 'sans-serif'],
      },
      animation: {
        'float-slow': 'float 8s ease-in-out infinite',
        'float-reverse': 'floatReverse 9s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 4s ease-in-out infinite',
        'shimmer': 'shimmer 2.5s infinite linear',
        'spin-slow': 'spin 12s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-14px) rotate(1deg)' },
        },
        floatReverse: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(14px) rotate(-1deg)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%': { opacity: '0.75', transform: 'scale(1.08)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        }
      }
    },
  },
  plugins: [],
}
