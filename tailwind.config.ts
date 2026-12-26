import type { Config } from 'tailwindcss';
import typography from '@tailwindcss/typography';

export default {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}'
  ],
  theme: {
    extend: {
      screens: {
        'xs': '420px',
      },
      colors: {
        background: 'var(--ds-surface-base)',
        surface: 'var(--ds-surface-muted)',
        'surface-strong': 'var(--ds-surface-strong)',
        muted: 'var(--ds-text-secondary)',
        accent: 'var(--ds-text-primary)',
        primary: 'var(--ds-text-primary)',
        secondary: 'var(--ds-text-tertiary)',
      },
      boxShadow: {
        glow: 'var(--ds-shadow)',
        soft: '0 24px 80px rgba(0, 0, 0, 0.5)'
      },
      fontFamily: {
        sans: ['var(--ds-font-family)'],
      },
      fontSize: {
        xs: 'var(--ds-font-xs)',
        sm: 'var(--ds-font-sm)',
        base: 'var(--ds-font-xl)',
        lg: 'var(--ds-font-lg)',
        xl: 'var(--ds-font-xl)',
        '2xl': 'var(--ds-font-2xl)',
        '3xl': 'var(--ds-font-3xl)',
        '4xl': 'var(--ds-font-4xl)',
        'ds-xs': 'var(--ds-font-xs)',
        'ds-sm': 'var(--ds-font-sm)',
        'ds-md': 'var(--ds-font-md)',
        'ds-lg': 'var(--ds-font-lg)',
        'ds-xl': 'var(--ds-font-xl)',
        'ds-2xl': 'var(--ds-font-2xl)',
        'ds-3xl': 'var(--ds-font-3xl)',
        'ds-4xl': 'var(--ds-font-4xl)',
      },
      spacing: {
        'ds-1': 'var(--ds-space-1)',
        'ds-2': 'var(--ds-space-2)',
        'ds-3': 'var(--ds-space-3)',
        'ds-4': 'var(--ds-space-4)',
        'ds-5': 'var(--ds-space-5)',
        'ds-6': 'var(--ds-space-6)',
        'ds-7': 'var(--ds-space-7)',
        'ds-8': 'var(--ds-space-8)',
      },
      borderRadius: {
        'ds-xs': 'var(--ds-radius-xs)',
        'ds-sm': 'var(--ds-radius-sm)',
        'ds-md': 'var(--ds-radius-md)',
        'ds-lg': 'var(--ds-radius-lg)',
        '3xl': '1.5rem',
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
    }
  },
  plugins: [typography]
} satisfies Config;
