// ESLint flat config for all TypeScript/JavaScript in the monorepo (CLAUDE.md §6: TypeScript strict, ESLint enforced).
// Each app may extend this with framework rules (React, etc.) when its code is added.
import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/build/**',
      '**/coverage/**',
      '**/target/**',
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
);
