import { defineBuildConfig } from 'unbuild';

export default defineBuildConfig({
  entries: ['src/index', { input: 'src/testing/index', name: 'testing' }],
  declaration: 'node16',
});
