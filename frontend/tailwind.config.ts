import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: '#05020F',
          raised: '#0C0720',
          panel: '#120A2E',
        },
        neon: {
          purple: '#A855F7',
          cyan: '#22D3EE',
          pink: '#F472B6',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'neon-purple': '0 0 0 1px rgba(168,85,247,0.35), 0 0 24px rgba(168,85,247,0.35)',
        'neon-cyan': '0 0 0 1px rgba(34,211,238,0.35), 0 0 24px rgba(34,211,238,0.35)',
        'neon-pink': '0 0 0 1px rgba(244,114,182,0.4), 0 0 28px rgba(244,114,182,0.35)',
      },
      backgroundImage: {
        'radial-glow':
          'radial-gradient(ellipse at top left, rgba(168,85,247,0.18), transparent 55%), radial-gradient(ellipse at bottom right, rgba(34,211,238,0.12), transparent 55%)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '0.7' },
          '50%': { opacity: '1' },
        },
      },
      animation: {
        'fade-in': 'fade-in 400ms ease-out both',
        'pulse-glow': 'pulse-glow 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
