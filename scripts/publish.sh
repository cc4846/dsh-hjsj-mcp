#!/usr/bin/env bash
# dsh-hjsj-mcp 发布脚本（发到公司 Nexus）
#
# 用法：
#   NPM_TOKEN=<token> bash scripts/publish.sh                 # 预检 → 构建 → 测试 → 发布 → 校验
#   bash scripts/publish.sh --dry-run                          # 只打包，不真正上传
#   bash scripts/publish.sh --bump                       # 先递增版本（预发布 +.1，正式版 +patch）
#   bash scripts/publish.sh --registry http://host/repo/ --tag next
#
# 选项：
#   --registry <url>   目标仓库，默认 $NPM_REGISTRY 或 npm_store（宿主仓库；
#                      组仓库 npm_public 只读，不能作为发布目标）
#   --tag <name>       dist-tag，默认 latest
#   --dry-run          只跑 npm publish --dry-run
#   --skip-tests       跳过 test（typecheck 仍执行）
#   --allow-dirty      允许工作区有未提交改动
#   --no-verify        发布后不校验仓库里的版本
#   --bump             发布前递增版本（不改 git tag）：`X.Y.Z-hjsj.N` 序号 +1，正式版 patch +1
#   -h, --help         显示帮助
#
# 认证：优先用 NPM_TOKEN（写入临时 npmrc，不碰 ~/.npmrc）；
#       未设置时回落到本机 npm 配置（npm login 过的）。
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

REGISTRY="${NPM_REGISTRY:-http://jn.hjsoft.com.cn:8081/repository/npm_store/}"
DIST_TAG=latest
DRY_RUN=0
SKIP_TESTS=0
ALLOW_DIRTY=0
VERIFY=1
BUMP=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    --registry) REGISTRY="$2"; shift 2 ;;
    --tag) DIST_TAG="$2"; shift 2 ;;
    --dry-run) DRY_RUN=1; shift ;;
    --skip-tests) SKIP_TESTS=1; shift ;;
    --allow-dirty) ALLOW_DIRTY=1; shift ;;
    --no-verify) VERIFY=0; shift ;;
    --bump|--bump-hjsj) BUMP=1; shift ;;
    -h|--help) sed -n '2,26p' "$0"; exit 0 ;;
    *) echo "未知参数：$1（-h 查看用法）" >&2; exit 2 ;;
  esac
done

[[ "$REGISTRY" == */ ]] || REGISTRY="$REGISTRY/"

if [[ -t 1 ]]; then
  C_OK=$'\033[32m'; C_ERR=$'\033[31m'; C_STEP=$'\033[1;36m'; C_OFF=$'\033[0m'
else
  C_OK=; C_ERR=; C_STEP=; C_OFF=
fi
step() { printf '\n%s==> %s%s\n' "$C_STEP" "$*" "$C_OFF"; }
ok()   { printf '%s  ok%s %s\n' "$C_OK" "$C_OFF" "$*"; }
die()  { printf '%s错误：%s%s\n' "$C_ERR" "$*" "$C_OFF" >&2; exit 1; }
have() { command -v "$1" >/dev/null 2>&1; }

require_cmd() {
  have "$1" || die "缺少命令：$1"
}

NPM_USERCONFIG=""
cleanup() { [[ -n "$NPM_USERCONFIG" && -f "$NPM_USERCONFIG" ]] && rm -f "$NPM_USERCONFIG"; }
trap cleanup EXIT

pkg_field() { node -p "require('./package.json')$1"; }
NAME="$(pkg_field '.name')"
VERSION="$(pkg_field '.version')"

# ------------------------------------------------------------------ 预检
step "预检"
require_cmd node; require_cmd npm; require_cmd git

node_major="$(node -p 'process.versions.node.split(".")[0]')"
[[ "$node_major" -ge 22 ]] || die "需要 Node >= 22，当前 $(node -v)"
ok "Node $(node -v)"

[[ "$NAME" == "dsh-hjsj-mcp" ]] || die "package.json 的 name 是 $NAME，不是 dsh-hjsj-mcp"
ok "包名 $NAME，当前版本 $VERSION"

git rev-parse --git-dir >/dev/null 2>&1 || die "当前目录不是 git 仓库"
branch="$(git rev-parse --abbrev-ref HEAD)"
ok "分支 $branch"
if [[ "$branch" != "main" && "$ALLOW_DIRTY" -eq 0 ]]; then
  die "当前不在 main 分支（$branch）；如确认要发，加 --allow-dirty"
fi

if [[ "$ALLOW_DIRTY" -eq 0 ]]; then
  if [[ -n "$(git status --porcelain)" ]]; then
    git status --short >&2
    die "工作区有未提交改动；先提交，或加 --allow-dirty"
  fi
  ok "工作区干净"
else
  printf '  跳过工作区检查（--allow-dirty）\n'
fi

if [[ "$BUMP" -eq 1 ]]; then
  step "递增版本"
  if [[ "$VERSION" =~ ^(.+)-hjsj\.([0-9]+)$ ]]; then
    next="${BASH_REMATCH[1]}-hjsj.$((BASH_REMATCH[2] + 1))"
    npm version "$next" --no-git-tag-version >/dev/null
  else
    # 正式版（无 -hjsj 后缀）递增 patch，避免手改漏掉。
    npm version patch --no-git-tag-version >/dev/null
  fi
  VERSION="$(pkg_field '.version')"
  ok "版本 -> $VERSION（记得提交这次改动）"
  if [[ "$ALLOW_DIRTY" -eq 0 ]]; then
    ALLOW_DIRTY=1
    printf '  版本变动后允许未提交改动继续发布\n'
  fi
fi

published="$(npm view "$NAME@$VERSION" version --registry "$REGISTRY" 2>/dev/null || true)"
if [[ "$published" == "$VERSION" ]]; then
  die "$NAME@$VERSION 已经发布过了；用 --bump 或手动改版本号"
fi
ok "目标版本未发布"

# 发版必须有变更记录：预发版本（-hjsj.N）豁免，正式版必须有 '## [X.Y.Z]' 段落。
if [[ "$VERSION" != *-hjsj.* ]]; then
  if ! grep -qF "## [$VERSION]" CHANGELOG.md; then
    die "CHANGELOG.md 里没有 '## [$VERSION] - YYYY-MM-DD' 段落；正式版必须先写变更记录（见 docs/release-workflow.md）"
  fi
  ok "CHANGELOG 有 $VERSION 的段落"
fi

# ------------------------------------------------------------------ 认证
step "认证"
if [[ -n "${NPM_TOKEN:-}" ]]; then
  NPM_USERCONFIG="$(mktemp)"
  auth_key="${REGISTRY#http://}"; auth_key="${auth_key#https://}"
  printf '//%s:_authToken=%s\n' "$auth_key" "$NPM_TOKEN" > "$NPM_USERCONFIG"
  ok "使用 NPM_TOKEN（临时 npmrc，不改 ~/.npmrc）"
else
  printf '  未设置 NPM_TOKEN，使用本机 npm 配置（需先 npm login）\n'
fi
printf '  仓库 %s\n' "$REGISTRY"

# ------------------------------------------------------------------ 构建与检查
step "构建"
npm run build
ok "构建完成"

step "类型检查"
npm run typecheck
ok "类型检查通过"

if [[ "$SKIP_TESTS" -eq 0 ]]; then
  step "单元测试"
  # 屏蔽 DSH_HOME：测试会把 OAuth 令牌写到 $DSH_HOME/.dsh，指向真实目录会弄脏用户数据。
  env -u DSH_HOME npm test
  ok "测试通过"
else
  printf '  跳过测试（--skip-tests）\n'
fi

# ------------------------------------------------------------------ 产物校验
step "产物校验"
pack_json="$(npm pack --dry-run --json --ignore-scripts 2>/dev/null | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const j=JSON.parse(s);console.log(JSON.stringify(j[0].files.map(f=>f.path)))})')"
node -e '
const files = JSON.parse(process.argv[1]);
const need = ["lib/index.js", "lib/client.js", "lib/index.d.ts", "dsh/cordis.patch.yml", "package.json"];
const missing = need.filter((f) => !files.includes(f));
if (missing.length) { console.error("缺少产物：" + missing.join(", ")); process.exit(1); }
if (files.some((f) => f.startsWith("src/"))) { console.error("产物里混入了 src/"); process.exit(1); }
console.log("  包含 " + files.length + " 个文件：" + files.join(", "));
' "$pack_json"
ok "tarball 内容正确"

# ------------------------------------------------------------------ 发布
step "发布 $NAME@$VERSION -> $REGISTRY（tag: $DIST_TAG）"
publish_args=(publish --registry "$REGISTRY" --tag "$DIST_TAG" --ignore-scripts)
[[ "$DRY_RUN" -eq 1 ]] && publish_args+=(--dry-run)
[[ -n "$NPM_USERCONFIG" ]] && publish_args+=(--userconfig "$NPM_USERCONFIG")

set +e
publish_out="$(npm "${publish_args[@]}" 2>&1)"
publish_rc=$?
set -e
printf '%s\n' "$publish_out"

if [[ "$publish_rc" -ne 0 ]]; then
  case "$publish_out" in
    *"PRO-licensed feature"*|*"Deploying to groups"*)
      die "Nexus OSS 不允许向 group 发布（PRO 功能）。让管理员新建 npm (hosted) 仓库（如 npm-internal），再把 npm_public group 的成员加上它；然后用 --registry 指向 hosted 仓库发布" ;;
    *"Repository does not allow publishing"*)
      die "该仓库是 group/proxy，不能写入。让 Nexus 管理员建 hosted 仓库（如 npm-internal）并加入 group，再用 --registry 指向它" ;;
    *"409"*|*"Conflict"*|*"EPUBLISHCONFLICT"*)
      die "版本已存在（409）。hosted 仓库默认禁止覆盖，请改版本号后重发" ;;
    *"401"*|*"E401"*|*"ENEEDAUTH"*)
      die "认证失败。确认 NPM_TOKEN 有效，且认证键与 registry 一致：//${REGISTRY#http://}:_authToken=..." ;;
    *"404"*|*"E404"*)
      die "registry 或仓库名不对：$REGISTRY" ;;
  esac
  die "npm publish 失败（退出码 $publish_rc）"
fi

if [[ "$DRY_RUN" -eq 1 ]]; then
  ok "dry-run 完成（未上传）"
  exit 0
fi
ok "已上传"

# ------------------------------------------------------------------ 校验
if [[ "$VERIFY" -eq 1 ]]; then
  step "校验仓库"
  seen=""
  for _ in 1 2 3 4 5; do
    seen="$(npm view "$NAME@$VERSION" version --registry "$REGISTRY" 2>/dev/null || true)"
    [[ "$seen" == "$VERSION" ]] && break
    sleep 2
  done
  if [[ "$seen" == "$VERSION" ]]; then
    ok "仓库里能查到 $NAME@$VERSION"
  else
    printf '  警告：暂时查不到 $NAME@$VERSION（Nexus 索引可能有延迟），稍后手动确认\n'
  fi
fi

step "完成"
printf '  %s\n' "安装：dsh plugin --profile desktop add $NAME"
printf '  %s\n' "打 tag：git tag v$VERSION && git push origin v$VERSION"
printf '  %s\n' "tarball：$(npm view "$NAME@$VERSION" dist.tarball --registry "$REGISTRY" 2>/dev/null || echo '—')"
