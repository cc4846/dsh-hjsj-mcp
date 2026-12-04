# 发布约定

本文件是这个仓库的**版本与发布纪律**。违反它的代价不是“多一个版本号”，而是把一条稳定的升级链路变成噪音：用户不知道哪个版本值得装，`CHANGELOG` 失去意义，线上出问题时也找不到干净的对照点。

一句话：**在分支上自由改，攒够一批再发版；版本号、tag、发布三件事同时发生，一次都不能单独发生。**

## 为什么写这条约定

反例就在版本历史里：`0.3.21`（修分页 `_meta`）和 `0.3.22`（换图标）相隔不到一小时，各自走了一遍“改版本 → 构建 → 打 tag → 发布 → 升级本地 profile”。

- 用户装一次要重启一次，两次都是“小版本”，没有升级动力；
- 两个版本之间没有可回溯的边界，出问题只能按 commit 逐个猜；
- 发布脚本每跑一次都要经过同一套校验，成本固定，收益却只有一行改动。

正确的做法是：`_meta` 修复和图标改动本来可以攒在同一次发版里。

## 分支

`main` 只在**发版时**前进——这里说的是会进包的东西（`src/`、`lib/`、`icon.svg`、`package.json`）。不进包的内容（`docs/`、`AGENTS.md`、`CONTRIBUTING.md`、CI 配置）不需要跟随发版，可以随时合进 `main`，不需要版本号。日常开发在分支上：

| 分支名 | 用途 |
| --- | --- |
| `feat/<简短主题>` | 新功能，例如 `feat/rich-view-actions` |
| `fix/<简短主题>` | 修 bug，例如 `fix/app-pagination-meta` |
| `docs/<简短主题>` | 文档，例如 `docs/release-workflow` |
| `chore/<简短主题>` | 构建、依赖、CI |
| `refactor/<简短主题>` | 不改行为的重构 |
| `hotfix/<简短主题>` | 线上事故，见“例外” |

分支上**可以随便提交**，提交粒度按可读性来，不需要“每个 commit 一个版本”。

### 分支上禁止的三件事

1. 不改 `package.json` 的 `version`；
2. 不打 tag；
3. 不跑 `scripts/publish.sh`。

变更记录写在 [CHANGELOG.md](../CHANGELOG.md) 的 `## [Unreleased]` 下，按 `Added / Changed / Fixed / Removed` 分类。

## 合批

一个“批次”= 一件能用一句话讲清楚的用户价值：一个修复、一个特性、一组同主题文档。判据是**发布说明能不能写成一句自然的话**，而不是 commit 数量。

- 合并方式：优先 PR（CI 会跑 `typecheck` + `test`），本地合并用 `git merge --no-ff <branch>` 保留批次边界；
- 合并进 `main` **不等于发版**。可以合很多次、隔几天再发；
- 合进去但未发布的改动，`CHANGELOG` 一直待在 `Unreleased` 里，这是正常状态。

## 发版（一次完整动作）

只有想把一批改动交付出去时，才在 `main` 上做这一组动作，**一次做完**：

1. **准备**：`main`、工作区干净、CI 绿（`pnpm typecheck && pnpm test`）。

2. **定版本号**（`package.json`）：
   - 修 bug → patch（`0.3.22` → `0.3.23`）
   - 新功能、不破坏兼容 → minor（`0.3.22` → `0.4.0`）
   - 破坏性变更 → major
   - 预发/试装 → `X.Y.Z-hjsj.N`（`scripts/publish.sh --bump` 就是按这个后缀递增）

3. **同一提交里改三样东西**：
   - `package.json` 的 `version`；
   - `CHANGELOG.md`：在 `## [Unreleased]` 下面开一段 `## [X.Y.Z] - YYYY-MM-DD`，把本次要交付的条目移进去；
   - `lib/`：`pnpm build`，产物是提交进仓库的，必须和源码同版本。

4. **提交**：`chore: X.Y.Z`（如果这一版几乎全是某个功能，也可以 `feat: ... (X.Y.Z)`）。

5. **打 tag 并推送**：
   ```bash
   git tag vX.Y.Z
   git push origin main vX.Y.Z
   ```

6. **发布到公司仓库**：
   ```bash
   bash scripts/publish.sh          # 默认就发 npm_store
   ```
   脚本会自动校验：在 `main`、工作区干净、版本未发布过、`CHANGELOG` 有对应段落、tarball 里有 `lib/`。

7. **升级本机 profile**（`~/.dsh/profiles/desktop`）：
   ```bash
   pnpm add dsh-hjsj-mcp@X.Y.Z
   ```
   完后重启桌面端 + 硬刷新，确认插件面板显示新版本号。

8. **收尾**：确认这次发版真的解决了问题；`CHANGELOG` 的版本段与 tag、npm 上的版本三者一致。

## 不要做的事

| ✗ 别这样 | 为什么 |
| --- | --- |
| 改一行文档就来个 `0.3.23` | 版本号是给用户的承诺，不是提交计数器 |
| 每个 commit 都 bump 一次 | `main` 上会堆出一串没有意义的版本 |
| 发布了又移动 tag | Nexus 上同名版本不能覆盖，只能发新版本；移动 tag 只会让 tag 与产物对不上 |
| 手上还有半成品就发版 | 用户装到的是半成品，回滚成本又落在用户身上 |
| 在分支上直接 `publish.sh` | 脚本会拦（不在 `main`），别用 `--allow-dirty` 绕 |

## 例外

只有两种情况允许“单独一版”：

- **线上事故**：`hotfix/<主题>` 分支，最小改动 + patch 版本，可以跳过合批，但事后要补 `CHANGELOG`；
- **依赖安全更新**：安全公告要求尽快跟进时，单独发 patch。

例外也要走完“发版”那一组动作，不能只改版本号不写 `CHANGELOG`。

## 附带约定

- **不要重排整个文件。** 一次提交里因为编辑器重排产生几百行 diff（例如只改一行却被 `JSON.stringify` 重写整个 `package.json`）会让 review 和 revert 都变难；改哪行就只动哪行。
- **测试失败要区分“新引入”和“既有”。** 既有失败要像 `tests/oauth-token-store.spec.ts` 那 4 个一样在 `CHANGELOG`/PR 里写明，不要用 `--skip-tests` 悄悄跳过。
- **`docs/` 里的设计文档跟随功能一起提交**，不要等到发版时才补。

## 相关

- [CONTRIBUTING.md](../CONTRIBUTING.md) — 开发环境、脚本、CI
- [CHANGELOG.md](../CHANGELOG.md) — 变更记录
- `scripts/publish.sh` — 发布脚本，带全部预检
