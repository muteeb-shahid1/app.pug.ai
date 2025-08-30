// functions/.eslintrc.js
module.exports = {
  root: true,
  env: { es6: true, node: true },
  extends: ["eslint:recommended", "google"],
  rules: {
    // Make life easier:
    "require-jsdoc": "off",
    "max-len": [
      "error",
      { code: 100, ignoreStrings: true, ignoreTemplateLiterals: true },
    ],
    // Firebase default expects single quotes; keep it:
    quotes: ["error", "single"],
    // Keep Google style for spacing/indent:
    "object-curly-spacing": ["error", "never"],
    "comma-dangle": ["error", "always-multiline"],
  },
  parserOptions: { ecmaVersion: 2020 },
};
