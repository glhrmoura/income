import type { Config } from 'tailwindcss';

export default {
  darkMode: 'class',
  future: {
    hoverOnlyWhenSupported: true,
  },
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: 'rgb(var(--c-paper) / <alpha-value>)',
        surface: 'rgb(var(--c-surface) / <alpha-value>)',
        graphite: {
          50: 'rgb(var(--c-graphite-50) / <alpha-value>)',
          100: 'rgb(var(--c-graphite-100) / <alpha-value>)',
          200: 'rgb(var(--c-graphite-200) / <alpha-value>)',
          300: 'rgb(var(--c-graphite-300) / <alpha-value>)',
          400: 'rgb(var(--c-graphite-400) / <alpha-value>)',
          500: 'rgb(var(--c-graphite-500) / <alpha-value>)',
          600: 'rgb(var(--c-graphite-600) / <alpha-value>)',
          700: 'rgb(var(--c-graphite-700) / <alpha-value>)',
          800: 'rgb(var(--c-graphite-800) / <alpha-value>)',
          900: 'rgb(var(--c-graphite-900) / <alpha-value>)',
        },
        forest: {
          50: 'rgb(var(--c-forest-50) / <alpha-value>)',
          100: 'rgb(var(--c-forest-100) / <alpha-value>)',
          200: 'rgb(var(--c-forest-200) / <alpha-value>)',
          400: 'rgb(var(--c-forest-400) / <alpha-value>)',
          500: 'rgb(var(--c-forest-500) / <alpha-value>)',
          600: 'rgb(var(--c-forest-600) / <alpha-value>)',
          700: 'rgb(var(--c-forest-700) / <alpha-value>)',
          800: 'rgb(var(--c-forest-800) / <alpha-value>)',
        },
        alert: {
          50: 'rgb(var(--c-alert-50) / <alpha-value>)',
          500: 'rgb(var(--c-alert-500) / <alpha-value>)',
          600: 'rgb(var(--c-alert-600) / <alpha-value>)',
        },
        chart: {
          1: 'rgb(var(--c-chart-1) / <alpha-value>)',
          2: 'rgb(var(--c-chart-2) / <alpha-value>)',
          3: 'rgb(var(--c-chart-3) / <alpha-value>)',
        },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config;
