/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Press Start 2P"', 'Silkscreen', 'monospace'],
        syne: ['Silkscreen', 'sans-serif'],
        mono: ['"Space Mono"', 'monospace'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        abyss: {
          950: '#0E0E12',
          900: '#16161C',
          850: '#1E1E26',
          800: '#2A2A34',
          700: '#3C3C4A',
          card: 'rgba(24, 24, 30, 0.90)',
          border: '#4A4A58',
        },
        sonar: {
          cyan: '#55FFFF',
          emerald: '#55FF55',
          amber: '#FFAA00',
          crimson: '#FF5555',
          glow: 'rgba(85, 255, 85, 0.18)',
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
