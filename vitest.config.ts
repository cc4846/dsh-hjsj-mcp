import { readFileSync } from 'node:fs'
import { configDefaults, defineConfig } from 'vitest/config'

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { name: string }

export default defineConfig({
  define: {
    __PKG_NAME__: JSON.stringify(pkg.name),
  },
  test: {
    // `.claude/worktrees/**` holds stale copies of this suite from an agent
    // worktree; collecting it ran ~18 spec files twice and inflated the count.
    exclude: [...configDefaults.exclude, 'tests/client-bundle.spec.ts', '.claude/**'],
  },
})
