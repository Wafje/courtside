/** @type {import('tailwindcss').Config} */

module.exports = {
  content: [
    './app/**/*.{js,vue,ts}',
    './nuxt.config.{js,ts}',
  ],
  theme: {
    fontFamily: {
      anton: ['Anton', 'sans-serif'],
    },
    extend: {},
  },
  plugins: [
    require('@tailwindcss/forms')
  ],
}
