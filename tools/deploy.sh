#!/bin/bash
# Build and publish dist/ to the gh-pages branch of github.com/<you>/kestrel.
set -e
cd "$(dirname "$0")/.."
REPO=kestrel
OWNER=$(gh api user -q .login)
npm run build
touch dist/.nojekyll
TMP=$(mktemp -d); cp -R dist/. "$TMP"/
cd "$TMP"; git init -q -b gh-pages; git add -A; git commit -qm "Deploy $(date -u +%Y-%m-%dT%H:%MZ)"
git remote add origin "https://github.com/$OWNER/$REPO.git"; git push -qf origin gh-pages
gh api -X POST "repos/$OWNER/$REPO/pages" -f "source[branch]=gh-pages" -f "source[path]=/" >/dev/null 2>&1 || true
rm -rf "$TMP"; echo "https://$OWNER.github.io/$REPO/"
