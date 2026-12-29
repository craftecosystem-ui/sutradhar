#!/usr/bin/env bash
# A museum's files anew from the commit that is live, after its release:
#     bash scripts/museums/again.sh <metal|stone|clay|hand-block> <its repository> <the live commit>
# Facts, own checks, plan, ledger and docs/CONTROL.md; then what changed, and the tests that read them. It needs node_modules
# here and in the repository, and that commit must have been fetched there. Look at new names in apart.json before you commit.
set -euo pipefail
id=$1 repo=$2 commit=$(git -C "$2" rev-parse --verify "$3^{commit}")
cd "$(dirname "$0")/../.."
run() { npx --no-install tsx "$@"; }
run scripts/museums/make.mjs "$repo" --commit "$commit"
run scripts/museums/ledger.mjs "$repo" --ref "$commit" --released "$commit" --apart
run scripts/museums/ledger.mjs --table
git diff --stat -- "museums/$id" docs/CONTROL.md
git diff -U0 -- "museums/$id/apart.json" | grep '^+ ' || echo 'no value that nobody has looked at'
run --conditions=react-server --test "tests/museums/*.test.ts"
run --test tests/ui/headings.test.ts tests/ui/real.test.ts
echo "museums/$id is made from $commit"
