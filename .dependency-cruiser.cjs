/**
 * Layer rules (same idea as the backend): dependencies point inwards only.
 *   ui → application → domain; infrastructure implements application ports.
 * Legacy view code (src/app, src/logic, src/pages, src/components) counts as ui.
 * src/app/container.ts and src/modules/<m>/composition.ts are composition roots and may wire anything.
 */
const UI_LEGACY = '^src/(app|logic|pages|components)/';
const COMPOSITION = '(^src/app/container\\.ts$|^src/modules/[^/]+/composition\\.ts$)';

module.exports = {
  forbidden: [
    {
      name: 'domain-is-pure',
      comment: 'domain/ may only import other domain code and pure libraries (decimal.js).',
      severity: 'error',
      from: { path: '/domain/' },
      to: {
        pathNot: ['/domain/', 'node_modules/decimal\\.js'],
      },
    },
    {
      name: 'application-no-outer-layers',
      comment: 'application/ may import domain and shared/application only — no React, fetch client or UI.',
      severity: 'error',
      from: { path: '/application/' },
      to: {
        pathNot: ['/domain/', '/application/'],
      },
    },
    {
      name: 'infrastructure-no-ui',
      severity: 'error',
      from: { path: '/infrastructure/' },
      to: { path: ['/ui/', UI_LEGACY] },
    },
    {
      name: 'ui-no-infrastructure',
      comment: 'UI talks to use cases/hooks, never to the HTTP client or HTTP repositories directly.',
      severity: 'error',
      from: { path: ['/ui/', UI_LEGACY], pathNot: COMPOSITION },
      to: { path: ['^src/api/', '/infrastructure/'] },
    },
    {
      name: 'modules-via-public-api',
      comment: 'Other modules import a module only through its index.ts.',
      severity: 'error',
      from: { path: '^src/modules/([^/]+)/', pathNot: COMPOSITION },
      to: {
        path: '^src/modules/([^/]+)/',
        pathNot: ['^src/modules/$1/', '^src/modules/[^/]+/index\\.ts$'],
      },
    },
    {
      name: 'legacy-via-public-api',
      severity: 'error',
      from: { path: UI_LEGACY, pathNot: COMPOSITION },
      to: { path: '^src/modules/[^/]+/', pathNot: '^src/modules/[^/]+/(index|composition)\\.ts$' },
    },
    {
      name: 'no-circular',
      severity: 'error',
      from: {},
      to: { circular: true, dependencyTypesNot: ['type-only'] },
    },
    {
      name: 'tests-not-imported',
      severity: 'error',
      from: { pathNot: '\\.test\\.tsx?$' },
      to: { path: ['\\.test\\.tsx?$', '^src/test/'] },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: { path: ['\\.test\\.tsx?$', '^src/test/'] },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.app.json' },
    enhancedResolveOptions: { exportsFields: ['exports'], conditionNames: ['import', 'require', 'node', 'default', 'types'] },
  },
};
