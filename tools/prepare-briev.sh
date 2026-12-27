#!/usr/bin/env bash
# Install an immutable compiler and its matching configuration and library together.
set -euo pipefail
revision=$(cat briev.lock)
[[ $revision =~ ^[0-9a-f]{40}$ ]] || { echo 'Expected a full lowercase Git commit in briev.lock' >&2; exit 1; }
root="target/briev/$revision"
mkdir -p target/briev
exec 9>target/briev/install.lock
flock 9
if [[ -x "$root/target/release/brievc" && -f "$root/.complete" ]]; then exit 0; fi
[[ ! -e "$root" ]] || { echo "Incomplete compiler at $root. Move it aside and retry." >&2; exit 1; }
repo=${BRIEV_REPO:-../briev-lang}
[[ $(git -C "$repo" rev-parse --verify "$revision^{commit}") == "$revision" ]] || {
    echo "Fetch Briev $revision in $repo or set BRIEV_ROOT to a built checkout." >&2
    exit 1
}
stage=$(mktemp -d target/briev/.prepare.XXXXXXXX)
trap 'rm -rf -- "$stage"' EXIT
git -C "$repo" archive "$revision" | tar -xf - -C "$stage"
(cd "$stage" && cargo build --locked --release --target-dir target)
test -x "$stage/target/release/brievc"
touch "$stage/.complete"
mv -T "$stage" "$root"
