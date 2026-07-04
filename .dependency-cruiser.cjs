/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      severity: 'error',
      comment: 'Circular dependencies make change ripple unpredictably.',
      from: {},
      to: { circular: true },
    },
    {
      name: 'domain-must-not-import-infra',
      severity: 'error',
      comment:
        'Domain logic stays framework-free. Infra depends on domain, never the reverse. ' +
        '(Rule only fires once src/domain and src/infra exist.)',
      from: { path: '^src/domain' },
      to: { path: '^src/infra' },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsConfig: { fileName: 'tsconfig.json' },
  },
};
