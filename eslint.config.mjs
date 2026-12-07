import js from '@eslint/js';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';

export default [
  { ignores: ['dist/', 'public/', '.*/'] },
  js.configs.recommended,
  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      'no-unused-vars': ['error', { ignoreRestSiblings: true }],
    },
  },
  reactHooks.configs.flat.recommended,
  { files: ['src/**/*.jsx'], ...jsxA11y.flatConfigs.recommended },
  {
    files: ['*.{js,mjs}', 'vite-plugins/**'],
    languageOptions: { globals: globals.node },
  },
];
