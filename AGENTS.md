# AGENTS.md

给自动化代理（也适用于人类贡献者）的硬性约定。完整背景与命令见 [docs/release-workflow.md](docs/release-workflow.md)。

## 版本与发布——最容易犯的错

- 除非用户**明确要求发版**（“发版 / 发布 / 升级版本 / 出个版本”），否则：
  - **不要**改 `package.json` 的 `version`；
  - **不要**打 `v*` tag；
  - **不要**运行 `scripts/publish.sh`；
  - **不要**升级本机 `~/.dsh/profiles/desktop`。
- 一个修复 + 一个图标 = **一次发版**，不是两次。改动攒在分支上，由用户决定何时合并、何时发。
- 变更记录写进 `CHANGELOG.md` 的 `## [Unreleased]`；只有发版时才提升为 `## [X.Y.Z] - YYYY-MM-DD`。

## 分支

`main` 只在发版时前进。日常工作在 `feat/<主题>`、`fix/<主题>`、`docs/<主题>`、`chore/<主题>` 上，可自由多次提交，合批后由用户合并。

## 代码

- `lib/` 是提交进仓库的构建产物；发版的提交必须包含最新的 `pnpm build` 结果。
- 提交前跑 `pnpm typecheck && pnpm test`，应当全绿（509 通过 / 1 跳过）。**测试必须隔离 `DSH_HOME`**：token store 走 `getDshDataDir()`（优先 `DSH_HOME`），只 mock `homedir()` 不够——用 `tests/helpers/isolated-home.ts` 的 `useIsolatedDshHome()`，它把两者都指向同一个临时目录。
- 只改需要改的行，不要重排整个文件（例如用 `JSON.stringify` 重写 `package.json`）。
- 文档按现有风格：README 英文为主、`README.zh-CN.md` 中文镜像；新增 `docs/` 文档用中文即可（本团队内部使用）。

## 发布链路（本 fork）

- 发布目标：Nexus `npm_store`，由 `scripts/publish.sh` 完成（默认值就是它）。
- 用户侧安装源：`npm_public` group（`npm_store` + `npm_proxy`），即 `~/.npmrc` 的默认 registry。
- 本 fork **不使用** `.github/workflows/release.yml` 发布（它面向 npmjs 的 OIDC 发布，在本 fork 上从未执行过）；tag 只用来标记版本，发布一律走 `scripts/publish.sh`。
