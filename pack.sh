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
  prism                 build the Prism instance zips (full, lite) into
                        dist/prism/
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
        preserve_listed_files "${dir%/}"
        warn_shadowed "${dir%/}"
    done
}

preserve_listed_files() {
    local dir=$1 before
    before=$(cat "$dir/index.toml")
    sync_preserve_flags "$dir/index.toml" "$dir/preserve.txt"
    if [ "$before" != "$(cat "$dir/index.toml")" ]; then
        (cd "$dir" && packwiz refresh)
    fi
}

sync_preserve_flags() {
    local index=$1 list file
    shift
    sed -i '/^preserve = true$/d' "$index"
    for list in "$@"; do
        if [ ! -f "$list" ]; then
            continue
        fi
        while read -r file; do
            if [ -z "$file" ]; then
                continue
            fi
            if ! grep -qxF "file = \"$file\"" "$index"; then
                echo "warning: $list lists $file, which $index doesn't have" >&2
                continue
            fi
            if ! preserved_files "$index" | grep -qxF "\"$file\""; then
                sed -i "s|^file = \"$file\"$|&\npreserve = true|" "$index"
            fi
        done < "$list"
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
        rsync -a --exclude=/pack.toml --exclude=/index.toml --exclude=/.packwizignore "$dir/" "dist/$name/"
    done

    sed -i -E "s/^(name = \".*)\"$/\1 ($name)\"/" "dist/$name/pack.toml"
    (cd "dist/$name" && packwiz refresh)

    apply_preserve_lists "dist/$name/index.toml" "$@"
    (cd "dist/$name" && packwiz refresh)
}

apply_preserve_lists() {
    local index=$1 o lists=(preserve.txt)
    shift
    for o in "$@"; do
        lists+=("$(overlay_dir "$o")/preserve.txt")
    done
    sync_preserve_flags "$index" "${lists[@]}"
}

preserved_files() {
    awk '/^\[\[files\]\]/ { file = "" } /^file = / { file = $3 } /^preserve = true/ { print file }' "$1"
}

# Servers just use the default for optionals, so we gotta manually manage it, and I made the mistake of making server
# not a full overlay
build_server() {
    mkdir -p dist/server
    find dist/server -mindepth 1 -delete
    cp -r dist/full/. dist/server/
    sed -i '/^preserve = true$/d' dist/server/index.toml
    sed -i 's/^optional = true$/optional = false/' dist/server/mods/*.pw.toml
    sed -i -E 's/^(name = ".*) \(full\)"$/\1 (server)"/' dist/server/pack.toml
    (cd dist/server && packwiz refresh)
}

pages_url=https://angelin01.github.io/minecraft-rapa
bootstrap_url=https://github.com/packwiz/packwiz-installer-bootstrap/releases/download/v0.0.3/packwiz-installer-bootstrap.jar
bootstrap_sha256=a8fbb24dc604278e97f4688e82d3d91a318b98efc08d5dbfcbcbcab6443d116c

fetch_bootstrap() {
    local jar=dist/.cache/packwiz-installer-bootstrap.jar
    mkdir -p dist/.cache
    if echo "$bootstrap_sha256  $jar" | sha256sum -c --status 2>/dev/null; then
        return
    fi
    curl -fsSL -o "$jar" "$bootstrap_url"
    echo "$bootstrap_sha256  $jar" | sha256sum -c --quiet
}

pack_version() {
    sed -n "s/^$1 = \"\(.*\)\"$/\1/p" pack.toml
}

# The rapa.java component makes Prism fetch Java 25 before the pre-launch runs.
# Prism names the imported instance after the zip, not instance.cfg.
build_prism() {
    local variant=$1 zip=$2 max_memory=$3 dir
    dir=dist/prism/$zip
    mkdir -p "$dir/.minecraft" "$dir/patches"
    cp dist/.cache/packwiz-installer-bootstrap.jar "$dir/.minecraft/"
    cp assets/rapa.webp "$dir/"

    cat >"$dir/instance.cfg" <<EOF
[General]
ConfigVersion=1.3
InstanceType=OneSix
name=$zip
iconKey=rapa
AutomaticJava=true
OverrideJavaArgs=true
JvmArgs=-XX:+UseZGC -XX:+UseCompactObjectHeaders -XX:+UseStringDeduplication
OverrideMemory=true
MinMemAlloc=4096
MaxMemAlloc=$max_memory
OverrideCommands=true
PreLaunchCommand=\\"\$INST_JAVA\\" -jar packwiz-installer-bootstrap.jar -t 4 $pages_url/$variant/pack.toml
EOF

    cat >"$dir/mmc-pack.json" <<EOF
{
    "components": [
        { "uid": "net.minecraft", "version": "$(pack_version minecraft)", "important": true },
        { "uid": "net.neoforged", "version": "$(pack_version neoforge)" },
        { "uid": "rapa.java", "cachedName": "Java 25", "cachedVersion": "1" }
    ],
    "formatVersion": 1
}
EOF

    cat >"$dir/patches/rapa.java.json" <<EOF
{
    "formatVersion": 1,
    "uid": "rapa.java",
    "name": "Java 25",
    "version": "1",
    "compatibleJavaMajors": [25],
    "compatibleJavaName": "java-runtime-epsilon"
}
EOF

    (cd "$dir" && python3 -m zipfile -c "../$zip.zip" instance.cfg mmc-pack.json patches .minecraft rapa.webp)
    rm -r "$dir"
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
    prism)
        lock_dist
        fetch_bootstrap
        rm -rf dist/prism
        build_prism full "Minecraft RAPA" 10240
        build_prism lite "Minecraft RAPA Lite" 6144
        ;;
    clean)
        lock_dist
        find dist -mindepth 1 ! -name '*.lock' -delete
        ;;
    pw)
        dir=$(overlay_dir "${1:?overlay}"); shift
        (cd "$dir" && packwiz "$@")
        preserve_listed_files "$dir"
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
