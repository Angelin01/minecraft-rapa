#!/usr/bin/env bash
set -euo pipefail

self=$(readlink -f "$0")
cd "$(dirname "$self")"

base=dist/.base

help() {
    cat <<EOF
usage: ${0##*/} <command>
  build <overlay...>    build one variant, named after the last overlay
  build-all             build lite, full, server (full without preserved
                        configs) and dev
  dev [overlay...]      build overlays (default: full dev), serve it,
                        rebuild on changes
  clean                 remove dist/
  pw <overlay> <args>   run packwiz inside an overlay ("lite" is the root)
  pw-all <args>         run packwiz in every overlay, then the root
  add <overlay> <source> <args>
                        packwiz <source> add into an overlay, resolving
                        dependencies against the base (e.g. add dev mr probejs)
EOF
}

lock_dev() {
    mkdir -p dist
    exec 9>dist/.lock
    if ! flock -n 9; then
        echo "dev is already running" >&2
        exit 1
    fi
}

lock_dist() {
    mkdir -p dist
    exec 8>dist/.build.lock
    if ! flock -n 8; then
        echo "waiting for another build to finish..." >&2
        flock 8
    fi
}

unlock_dist() {
    exec 8>&-
}

pw_all_root_last() {
    local dir
    for dir in overlays/*/ .; do
        echo ">> $dir" >&2
        (cd "$dir" && packwiz "$@")
        warn_shadowed "${dir%/}"
    done
}

add_resolving_deps_against_base() {
    local dir source
    dir=$(overlay_dir "${1:?overlay}")
    source=${2:?source}
    shift 2
    packwiz "$source" add "$@" --meta-folder-base "$dir"
    pw_all_root_last refresh
}

overlay_dir() {
    if [ -d "overlays/$1" ]; then
        echo "overlays/$1"
    elif [ "$1" = lite ]; then
        echo .
    else
        echo "unknown overlay: $1" >&2
        exit 1
    fi
}

warn_shadowed() {
    local dir=$1 f
    if [ "$dir" = . ]; then
        return
    fi
    (cd "$dir" && find . -name '*.pw.toml') | while read -r f; do
        f=${f#./}
        if [ -e "$f" ]; then
            echo "warning: $dir/$f shadows base $f" >&2
        fi
    done
}

validate_overlays() {
    local o
    for o in "$@"; do
        overlay_dir "$o" >/dev/null
    done
}

prepare() {
    mkdir -p "$base"
    find "$base" -mindepth 1 -delete
    git ls-files -z --cached --others --exclude-standard \
        | grep -zv '^overlays/' | existing_only | xargs -0 cp --parents -t "$base"
}

existing_only() {
    local f
    while IFS= read -r -d '' f; do
        if [ -e "$f" ]; then
            printf '%s\0' "$f"
        fi
    done
}

build() {
    local name=${!#} o dir

    validate_overlays "$@"

    mkdir -p "dist/$name"
    find "dist/$name" -mindepth 1 -delete
    cp -r "$base/." "dist/$name/"

    for o in "$@"; do
        dir=$(overlay_dir "$o")
        if [ "$dir" = . ]; then
            continue
        fi
        rsync -a --exclude=/pack.toml --exclude=/index.toml "$dir/" "dist/$name/"
    done

    sed -i -E "s/^(name = \".*)\"$/\1 ($name)\"/" "dist/$name/pack.toml"
    (cd "dist/$name" && packwiz refresh)

    restore_overlay_preserve_flags "dist/$name/index.toml" "$@"
    (cd "dist/$name" && packwiz refresh)
}

restore_overlay_preserve_flags() {
    local index=$1 o dir
    shift
    for o in "$@"; do
        dir=$(overlay_dir "$o")
        if [ "$dir" != . ]; then
            copy_preserve_flags "$dir/index.toml" "$index"
        fi
    done
}

preserved_files() {
    awk '/^\[\[files\]\]/ { file = "" } /^file = / { file = $3 } /^preserve = true/ { print file }' "$1"
}

# Servers aren't hand managed ever, so we ignore preserve
build_server() {
    mkdir -p dist/server
    find dist/server -mindepth 1 -delete
    cp -r dist/full/. dist/server/
    sed -i '/^preserve = true$/d' dist/server/index.toml
    sed -i -E 's/^(name = ".*) \(full\)"$/\1 (server)"/' dist/server/pack.toml
    (cd dist/server && packwiz refresh)
}

copy_preserve_flags() {
    local file
    preserved_files "$1" | while read -r file; do
        if ! preserved_files "$2" | grep -qxF "$file"; then
            sed -i "s|^file = $file$|&\npreserve = true|" "$2"
        fi
    done
}

cmd=${1:-empty}
if [ $# -gt 0 ]; then
    shift
fi

case "$cmd" in
    build)
        if [ $# -eq 0 ]; then
            help
            exit 1
        fi
        lock_dist
        prepare
        build "$@"
        ;;
    build-all)
        lock_dist
        prepare
        build lite
        build full
        build_server
        build full dev
        ;;
    dev)
        lock_dev
        if [ $# -eq 0 ]; then
            set -- full dev
        fi
        lock_dist
        prepare
        build "$@"
        unlock_dist
        (cd "dist/${!#}" && exec packwiz serve) &
        serve=$!
        watchexec --ignore dist --ignore .git --ignore instance -- "$self" build "$@" &
        trap 'kill $serve $!' EXIT
        wait
        ;;
    clean)
        lock_dist
        find dist -mindepth 1 ! -name '*.lock' -delete
        ;;
    pw)
        dir=$(overlay_dir "${1:?overlay}"); shift
        (cd "$dir" && packwiz "$@")
        warn_shadowed "$dir"
        ;;
    pw-all)
        pw_all_root_last "$@"
        ;;
    add)
        add_resolving_deps_against_base "$@"
        ;;
    help|-h|--help)
        help
        ;;
    *)
        help
        exit 1
        ;;
esac
