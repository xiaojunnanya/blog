import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const result = spawnSync(
  process.execPath,
  [
    require.resolve('@docusaurus/core/bin/docusaurus.mjs'),
    'build',
    ...process.argv.slice(2),
  ],
  {
    stdio: 'inherit',
    env: {
      ...process.env,
      // A concurrent build must not overwrite the running dev server's modules.
      DOCUSAURUS_GENERATED_FILES_DIR_NAME: '.docusaurus-build',
    },
  },
)

if (result.error) throw result.error
process.exitCode = result.status ?? 1
