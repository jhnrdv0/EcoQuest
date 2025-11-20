/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html", 
    "./src/**/*.{js,ts,jsx,tsx}", 
  ],
  theme: {
    extend: {
      fontFamily: {
        'display': ['"Lilita One"', 'cursive'],
      },
      textShadow: {
        'logo': '3px 3px 0 #3b5998, 4px 4px 0 #2d4573, 5px 5px 0 #203554',
      },
    },
  },
  plugins: [
    require('tailwindcss-textshadow')
  ],
}