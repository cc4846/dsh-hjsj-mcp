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

**This fork distributes packages exclusively through GitHub Releases.** Pushing a `v*` tag triggers `.github/workflows/release.yml` to validate, build and smoke-test the package before uploading the `.tgz` asset.

The full convention — branch names, when a batch is ready, what a release commit contains — lives in **[docs/release-workflow.md](docs/release-workflow.md)**. The short version:

1. Work on a topic branch (`feat/`, `fix/`, `docs/`, `chore/`). Do not touch `version`, do not tag, do not publish.
2. Accumulate changes in `CHANGELOG.md` under `## [Unreleased]`; merge the batch into `main`.
3. When the batch should ship, **once**: bump `version`, turn `[Unreleased]` into `## [X.Y.Z] - YYYY-MM-DD`, run `pnpm build`, commit `chore: X.Y.Z`, `git tag vX.Y.Z`, push both.
4. Check the Release workflow and confirm `dsh-hjsj-mcp-X.Y.Z.tgz` appears under the release's Assets. Install or upgrade using that asset URL.

### Gotchas

- **Never move a published tag.** Cut a new patch instead.
- **Version bumps are not commit counters.** One fix plus one icon is one release, not two.
