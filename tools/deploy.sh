#!/usr/bin/env bash
# Build for production, check the result, and copy it to the live docroot.
#
#   npm run deploy                  build, check, publish
#   npm run deploy -- --dry-run     build and check, then list what would change
#   npm run deploy -- --rollback    put back the version the last deploy replaced
#
# DEPLOY_DIR overrides the target (default /var/webbuild, which Apache serves).
set -euo pipefail
cd "$(dirname "$0")/.."

target=${DEPLOY_DIR:-/var/webbuild}
build=dist/portfolio
previous=dist/previous-live

fail() { echo "deploy: $*" >&2; exit 1; }

[[ -d $target ]] || fail "$target does not exist"

# New hashed files land before the pages that use them, and old files go last,
# so no visitor gets a page whose scripts aren't there yet.
publish() {
  rsync -rlt --exclude='*.html' "$1/" "$target/"
  rsync -rlt --delete-after "$1/" "$target/"
}

case ${1:-} in
  --rollback)
    [[ -f $previous/browser/index.html ]] || fail "no previous version in $previous"
    publish "$previous"
    echo "Restored the previous version to $target"
    exit ;;
  --dry-run | '') ;;
  *) fail "unknown option $1" ;;
esac

npm run build

echo "Checking the build"
site=$build/browser
for page in index.html {home,portfolio,resume,contact,privacy,404}/index.html robots.txt sitemap.xml; do
  [[ -s $site/$page ]] || fail "$page is missing from the build"
done
for page in index.html {portfolio,resume,contact,privacy}/index.html; do
  if grep -q '<meta name="robots" content="noindex"' "$site/$page"; then
    fail "$page is marked noindex (development build?)"
  fi
done
grep -q 'entry__content' "$site/portfolio/index.html" || fail "the case files were not prerendered"
while read -r path; do
  [[ -s $site/$path || -s $site/${path}index.html ]] || fail "sitemap.xml lists /$path, which is not in the build"
done < <(grep -oP '<loc>https://lou\.blue/\K[^<]*' "$site/sitemap.xml")

if [[ ${1:-} == --dry-run ]]; then
  rsync -rlt --delete --dry-run --itemize-changes --checksum "$build/" "$target/"
  echo "Dry run: nothing was published"
  exit
fi

if [[ -f $target/browser/index.html ]]; then
  mkdir -p "$previous"
  rsync -rlt --delete "$target/" "$previous/"
fi
publish "$build"
echo "Published to $target"
