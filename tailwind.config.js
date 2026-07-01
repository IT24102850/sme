/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#FBF9F4',
        paper2: '#F3EFE6',
        ink: '#14231F',
        ink2: '#3C4A45',
        line: '#DAD3C2',
        marigold: '#E8A33D',
        marigolddark: '#C9832A',
        teal: '#1F6F5C',
        tealdark: '#154E41',
        terracotta: '#C1502E',
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(20,35,31,0.06), 0 1px 12px rgba(20,35,31,0.05)',
      },
    },
  },
  plugins: [],
}
