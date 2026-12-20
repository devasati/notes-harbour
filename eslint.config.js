// ESLint flat config for all TypeScript/JavaScript in the monorepo (CLAUDE.md §6: TypeScript strict, ESLint enforced).
// Each app may extend this with framework rules (React, etc.) when its code is added.
import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/build/**',
      '**/coverage/**',
      '**/target/**',
      '**/.react-router/**',
      '**/playwright-report/**',
      '**/test-results/**',
      // Python virtual environments (their installed packages contain unrelated JavaScript)
      '**/.venv/**',
      '**/.venv-*/**',
      'reports/**',
      '.venv*/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    rules: {
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      eqeqeq: ['error', 'always'],
    },
  },
  {
    files: ['apps/website/**/*.{ts,tsx}'],
    ...reactHooks.configs.flat['recommended-latest'],
  },
  {
    // Build and test-server scripts run in Node and report progress on the console.
    files: ['**/scripts/**/*.mjs', '**/e2e/**/*.mjs'],
    languageOptions: { globals: { process: 'readonly', console: 'readonly', URL: 'readonly' } },
    rules: { 'no-console': 'off' },
  },
);
