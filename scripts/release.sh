#!/usr/bin/env bash
# 发布 dsh-hjsj-mcp 到公司 Nexus npm 仓库。
#
# 用法（在本机，能访问 jn.hjsoft.com.cn）：
#   NPM_TOKEN=<nexus npm token> ./scripts/release.sh
#   NPM_REGISTRY=http://jn.hjsoft.com.cn:8081/repository/npm-hosted/ ./scripts/release.sh
#
# 说明：
#   - 默认发布到 npm_public（Nexus 的 npm group）。若报
#     "Repository does not allow publishing"，说明该仓库是 group/proxy，
#     需要改发到 hosted 仓库（如 npm-hosted），并让 group 包含它。
#   - NPM_TOKEN 取 Nexus 里“npm token”或用户名密码的 base64。
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

REGISTRY="${NPM_REGISTRY:-http://jn.hjsoft.com.cn:8081/repository/npm_public/}"
[[ "$REGISTRY" == */ ]] || REGISTRY="$REGISTRY/"

if [[ -z "${NPM_TOKEN:-}" ]]; then
  echo "NPM_TOKEN 未设置：请给 Nexus 的 npm token，或用 base64(user:password)" >&2
  exit 1
fi
if [[ "${ALLOW_DIRTY:-0}" != "1" && -n "$(git status --porcelain)" ]]; then
  echo "工作区不干净：先提交，或 ALLOW_DIRTY=1 强制发布" >&2
  exit 1
fi

echo "== build =="
npm run build
echo "== typecheck =="
npm run typecheck
echo "== test =="
npm test

userconfig="$(mktemp)"
trap 'rm -f "$userconfig"' EXIT
auth_key="${REGISTRY#http://}"
auth_key="${auth_key#https://}"
printf '//%s:_authToken=%s\n' "$auth_key" "$NPM_TOKEN" > "$userconfig"

echo "== publish $(node -p "require('./package.json').name + '@' + require('./package.json').version") -> $REGISTRY =="
# CI/本地都先跑过 typecheck/test；prepublishOnly 依赖 pnpm，这里跳过钩子。
npm publish --registry "$REGISTRY" --userconfig "$userconfig" --ignore-scripts
