/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    screens: {
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1600px',
    },
    extend: {
      colors: {
        paper: 'rgb(var(--paper) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)',
        soft: 'rgb(var(--soft) / <alpha-value>)',
        rule: 'rgb(var(--rule) / <alpha-value>)',
        signal: 'rgb(var(--signal) / <alpha-value>)',
        // fixed values for surfaces that do not invert with the theme
        black: '#0D0D0C',
        white: '#F0F0ED',
      },
      fontFamily: {
        sans: ['Geist', '"Helvetica Neue"', 'Arial', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      spacing: {
        gutter: 'var(--gutter)',
        margin: 'var(--margin)',
        section: 'var(--section)',
      },
      transitionTimingFunction: {
        out: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
