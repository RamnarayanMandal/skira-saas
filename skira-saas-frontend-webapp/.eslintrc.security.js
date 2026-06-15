// ESLint Security Configuration
// Extends main ESLint config with security-focused rules

module.exports = {
  extends: [
    './eslint.config.js',
    'plugin:security/recommended',
    'plugin:@typescript-eslint/recommended-requiring-type-checking',
  ],
  plugins: ['security', 'no-secrets', 'anti-trojan-source'],
  rules: {
    // Security Rules
    'security/detect-object-injection': 'error',
    'security/detect-non-literal-regexp': 'error',
    'security/detect-unsafe-regex': 'error',
    'security/detect-buffer-noassert': 'error',
    'security/detect-child-process': 'error',
    'security/detect-disable-mustache-escape': 'error',
    'security/detect-eval-with-expression': 'error',
    'security/detect-no-csrf-before-method-override': 'error',
    'security/detect-non-literal-fs-filename': 'error',
    'security/detect-non-literal-require': 'error',
    'security/detect-possible-timing-attacks': 'error',
    'security/detect-pseudoRandomBytes': 'error',
    'security/detect-bidi-characters': 'error',

    // Secrets Detection
    'no-secrets/no-secrets': [
      'error',
      {
        tolerance: 4.2,
        additionalRegexes: {
          'API Key': 'sk_[a-zA-Z0-9]{24,}',
          'JWT Token': 'eyJ[A-Za-z0-9-_=]+\\.[A-Za-z0-9-_=]+\\.[A-Za-z0-9-_.+/=]*',
          'Private Key': '-----BEGIN (RSA )?PRIVATE KEY-----',
          'AWS Access Key': 'AKIA[0-9A-Z]{16}',
        },
      },
    ],

    // Anti-Trojan Source
    'anti-trojan-source/no-bidi': 'error',

    // TypeScript Security
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/no-unsafe-assignment': 'error',
    '@typescript-eslint/no-unsafe-call': 'error',
    '@typescript-eslint/no-unsafe-member-access': 'error',
    '@typescript-eslint/no-unsafe-return': 'error',
    '@typescript-eslint/no-unsafe-argument': 'error',

    // Additional Security Rules
    'no-eval': 'error',
    'no-implied-eval': 'error',
    'no-new-func': 'error',
    'no-script-url': 'error',
    'no-inline-comments': 'warn',
    'no-console': 'warn',
  },
  overrides: [
    {
      files: ['*.test.ts', '*.test.tsx', '*.spec.ts', '*.spec.tsx'],
      rules: {
        'no-console': 'off',
        'security/detect-object-injection': 'off',
      },
    },
  ],
};
