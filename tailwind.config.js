/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        hubfi: {
          50: '#ECFDFA',
          100: '#D1FAF1',
          200: '#A6F3E4',
          300: '#6FE6D2',
          400: '#2DD4BF',
          500: '#14B8A6',
          600: '#0EA89B',
          700: '#0F857C',
          800: '#115E59',
          900: '#134E48',
        },
        etapa: {
          precadastro: '#FB923C',
          analise: '#60A5FA',
          proposta: '#A78BFA',
          formalizacao: '#86EFAC',
          finalizado: '#22C55E',
        },
        podium: {
          gold: '#F5B83C',
          silver: '#B7BCC7',
          bronze: '#C97A4B',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.04), 0 1px 3px rgba(15, 23, 42, 0.06)',
        'card-hover':
          '0 8px 24px -8px rgba(15, 23, 42, 0.12), 0 4px 8px -4px rgba(15, 23, 42, 0.08)',
        'gold-glow': '0 12px 32px -8px rgba(245, 184, 60, 0.35)',
      },
    },
  },
  plugins: [],
};
