/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        civic: {
          bg: '#F8F7F4',
          paper: '#FFFFFF',
          border: '#E5E2DC',
          ink: '#1C1917',
          muted: '#57534E',
          terracotta: '#C2410C',
          terracottaHover: '#9A3412',
          saffronTint: '#FFF7ED',
          sage: '#15803D',
          sageBg: '#DCFCE7',
          amber: '#B45309',
          amberBg: '#FEF3C7',
          slate: '#334155',
          slateBg: '#F1F5F9',
          crimson: '#B91C1C',
          crimsonBg: '#FEE2E2',
        },
      },
      boxShadow: {
        physical: '0 4px 20px -2px rgba(28, 25, 23, 0.05)',
        'physical-hover': '0 12px 28px -4px rgba(28, 25, 23, 0.09)',
        terracotta: '0 16px 32px -10px rgba(194, 65, 12, 0.28)',
      },
      keyframes: {
        wave: {
          '0%, 100%': { transform: 'scaleY(0.35)' },
          '50%': { transform: 'scaleY(1)' },
        },
      },
      animation: {
        wave: 'wave 1s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
