/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: '#090909', 2: '#111110', 3: '#171715', 4: '#1f1f1c' },
        paper: { DEFAULT: '#e8e9e1', 2: '#dcddd5', 3: '#f3f3ef' },
        sand: '#b8b3a6',
        moss: '#8b8e80',
        lime: { DEFAULT: '#c5ff89', 2: '#b4fc73', 3: '#9be85a' },
      },
      fontFamily: {
        sans: ['"Inter Tight"', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      letterSpacing: { tightest: '-0.055em', tighter2: '-0.04em' },
      borderRadius: { '4xl': '2rem', '5xl': '2.75rem' },
    },
  },
  plugins: [],
};
