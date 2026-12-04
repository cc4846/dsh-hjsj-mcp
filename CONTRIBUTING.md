# Contributing

## Development

```bash
pnpm install
pnpm typecheck
pnpm build
pnpm test
pnpm test:artifact   # builds first, then checks the packaged client bundle
```

## Releasing

**This fork publishes to the internal Nexus (`npm_store`), not to npmjs.com**, and it does not use GitHub Actions to publish. `.github/workflows/release.yml` is inherited from upstream and still listens for `v*` tags, but it targets npmjs.com via OIDC and Actions has never executed on this fork — it is not part of the release path here, and a tag push publishes nothing.

The full convention — branch names, when a batch is ready, what a release commit contains — lives in **[docs/release-workflow.md](docs/release-workflow.md)**. The short version:

1. Work on a topic branch (`feat/`, `fix/`, `docs/`, `chore/`). Do not touch `version`, do not tag, do not publish.
2. Accumulate changes in `CHANGELOG.md` under `## [Unreleased]`; merge the batch into `main`.
3. When the batch should ship, **once**: bump `version`, turn `[Unreleased]` into `## [X.Y.Z] - YYYY-MM-DD`, run `pnpm build`, commit `chore: X.Y.Z`, `git tag vX.Y.Z`, push both.
4. `bash scripts/publish.sh` — it verifies branch, clean tree, unpublished version, a matching `CHANGELOG` section, and the tarball contents, then publishes to `npm_store`.
5. Upgrade any local profile: `pnpm add dsh-hjsj-mcp@X.Y.Z`.

### Gotchas

- **Never re-tag a version that published successfully.** Nexus rejects republishing an existing version; cut a new patch instead.
- **A tag push no longer publishes anything.** Tags are markers only — the publish happens in `scripts/publish.sh`, on `main`, from a clean tree.
- **Version bumps are not commit counters.** One fix plus one icon is one release, not two.
