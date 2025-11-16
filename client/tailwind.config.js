/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'cartoon-bg': '#FFF8DC',
        'cartoon-primary': '#FF6B6B',
        'cartoon-secondary': '#4ECDC4',
        'cartoon-accent': '#FFE66D',
        'cartoon-success': '#95E1D3',
        'cartoon-purple': '#A78BFA',
        'cartoon-blue': '#60A5FA',
      },
      fontFamily: {
        'cartoon': ['"Comic Sans MS"', 'cursive', 'sans-serif'],
        'display': ['"Patrick Hand"', '"Comic Sans MS"', 'cursive', 'sans-serif'],
        'stickman': ['"Permanent Marker"', '"Patrick Hand"', 'cursive'],
      },
      borderRadius: {
        'wonky': '255px 15px 225px 15px/15px 225px 15px 255px',
        'sketch': '15px 255px 15px 225px/255px 15px 225px 15px',
      },
      boxShadow: {
        'cartoon': '8px 8px 0px 0px rgba(0, 0, 0, 0.2)',
        'cartoon-hover': '12px 12px 0px 0px rgba(0, 0, 0, 0.2)',
        'sketch': '3px 3px 0px rgba(0,0,0,0.9)',
      },
      backgroundImage: {
        'paper': "url(\"data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence baseFrequency='0.9'/%3E%3C/filter%3E%3Crect width='100' height='100' filter='url(%23noise)' opacity='0.05'/%3E%3C/svg%3E\")",
      },
    },
  },
  plugins: [],
}
