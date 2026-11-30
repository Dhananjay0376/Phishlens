/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['Cinzel', 'serif'],
        syne: ['Syne', 'sans-serif'],
        mono: ['Space Mono', 'monospace'],
        sans: ['Plus Jakarta Sans', 'sans-serif'],
      },
      colors: {
        abyss: {
          950: '#04070F',
          900: '#070D1A',
          850: '#0B1324',
          800: '#101C33',
          700: '#192846',
          card: 'rgba(11, 19, 36, 0.72)',
          border: 'rgba(56, 189, 248, 0.12)',
        },
        sonar: {
          cyan: '#00F2FE',
          emerald: '#00F5A0',
          amber: '#F59E0B',
          crimson: '#FF2A5F',
          glow: 'rgba(0, 242, 254, 0.15)',
        },
        parchment: {
          100: '#F5F2EB',
          200: '#E8E3D7',
          300: '#C7C0B0',
        }
      },
      animation: {
        'sonar-ping': 'sonarPing 3s cubic-bezier(0, 0, 0.2, 1) infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float-slow': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        sonarPing: {
          '0%': { transform: 'scale(0.8)', opacity: '0.8' },
          '100%': { transform: 'scale(2.2)', opacity: '0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        }
      }
    },
  },
  plugins: [],
}
