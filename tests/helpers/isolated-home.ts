import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach } from 'vitest'

export interface IsolatedHome {
  /** The temp directory standing in for the user's home during the current test. */
  homeDir(): string
}

/**
 * Isolates the on-disk OAuth token store for every test in the calling file.
 *
 * The store resolves its directory through `getDshDataDir()`, which prefers
 * `DSH_HOME` and falls back to `homedir()` only when that is unset. A shell that
 * exports `DSH_HOME` (DSH itself does) therefore walks straight past a
 * `homedir()`-only mock: the tests then read the developer's real
 * `~/.dsh/mcp-apps/oauth`, write fixtures into it, and fail on tokens left
 * behind by an earlier run. Pointing both knobs at the same temp directory
 * makes the isolation hold either way.
 *
 * Call this at module scope, then read it from the file's `vi.mock('node:os')`
 * factory as `homedir: () => isolated.homeDir()`. The arrow defers the read
 * until a test is running, so the hoisted mock factory never touches the value
 * while it is still uninitialized.
 */
export function useIsolatedDshHome(prefix: string): IsolatedHome {
  let homeDir = ''
  let previousDshHome: string | undefined

  beforeEach(() => {
    homeDir = mkdtempSync(join(tmpdir(), prefix))
    previousDshHome = process.env.DSH_HOME
    process.env.DSH_HOME = join(homeDir, '.dsh')
  })

  afterEach(() => {
    rmSync(homeDir, { recursive: true, force: true })
    if (previousDshHome === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = previousDshHome
  })

  return { homeDir: () => homeDir }
}
