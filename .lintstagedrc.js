const path = require('path');

// Two independent apps, each with its own ESLint config and its own
// node_modules. Run each app's eslint from that app's directory (paths made
// relative to it) so the right config + plugins resolve. Prettier is shared and
// can format any staged file from the repo root.
module.exports = {
  // Backend (NestJS) - ESLint --fix, then Prettier.
  'backend/**/*.ts': (filenames) => {
    const cwd = path.join(process.cwd(), 'backend');
    const files = filenames.map((f) => path.relative(cwd, f));
    return [
      `bash -c "cd backend && npx eslint --fix ${files.join(' ')}"`,
      `prettier --write ${filenames.join(' ')}`,
    ];
  },

  // Frontend (Next.js) - ESLint --fix, then Prettier.
  'frontend/**/*.{ts,tsx}': (filenames) => {
    const cwd = path.join(process.cwd(), 'frontend');
    const files = filenames.map((f) => path.relative(cwd, f));
    return [
      `bash -c "cd frontend && npx eslint --fix ${files.join(' ')}"`,
      `prettier --write ${filenames.join(' ')}`,
    ];
  },

  // Everything else that Prettier understands - format only, no lint.
  '{backend,frontend}/**/*.{js,html,css,scss,json,md}': (filenames) =>
    `prettier --write ${filenames.join(' ')}`,
};
