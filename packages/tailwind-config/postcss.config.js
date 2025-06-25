/** @type {import('postcss-load-config').Config} */
const postcssConfig = {
  plugins: {
    '@tailwindcss/postcss': {},
    autoprefixer: {},
  },
}

module.exports = postcssConfig;
module.exports.postcssConfig = postcssConfig;