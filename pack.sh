#!/usr/bin/env bash
set -euo pipefail


cd "$(dirname "$(readlink -f "$0")")"
self=$(realpath "$0")

help() {
    cat <<EOF
usage: ${0##*/} <command>
  build <overlay...>    build one variant, named after the last overlay
  build-all             build lite, full and dev
  dev                   build full+dev, serve it, rebuild on changes
  clean                 remove dist/
  pw <overlay> <args>   run packwiz inside an overlay
EOF
}

prepare() {
    mkdir -p dist/base
    find dist/base -mindepth 1 -delete
    git ls-files -z --cached --others --exclude-standard \
        | grep -zv '^overlays/' | xargs -0 cp --parents -t dist/base
}

build() {
    local name=${!#}

    mkdir -p "dist/$name"
    find "dist/$name" -mindepth 1 -delete
    cp -r dist/base/. "dist/$name/"

    for o in "$@"; do
        if [ -d "overlays/$o" ]; then
            rsync -a --exclude=/pack.toml --exclude=/index.toml "overlays/$o/" "dist/$name/"
        fi
    done

    sed -i -E "s/^(name = \".*)\"$/\1 ($name)\"/" "dist/$name/pack.toml"
    (cd "dist/$name" && packwiz refresh)
}

cmd=${1:-empty}
shift || true

case "$cmd" in
    build)
        [ $# -gt 0 ] || { help; exit 1; }
        prepare
        build "$@"
        ;;
    build-all)
        prepare
        build lite
        build full
        build full dev
        ;;
    dev)
        prepare
        build full dev
        (cd dist/dev && exec packwiz serve) &
        serve=$!
        trap 'kill $serve' EXIT
        watchexec --ignore dist --ignore .git -- "$self" build full dev
        ;;
    clean)
        rm -rf dist
        ;;
    pw)
        o=${1:?overlay}; shift
        (cd "overlays/$o" && packwiz "$@")
        ;;
    help|-h|--help)
        help
        ;;
    *)
        help
        exit 1
        ;;
esac
