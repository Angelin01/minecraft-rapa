# Minecraft RAPA

Downloads:
- [RAPA Full](https://angelin01.github.io/minecraft-rapa/Minecraft%20RAPA.zip): complete, with eye candy, resource packs,
  extra sounds and a high Distant Horizons preset by default.
- [RAPA Lite](https://angelin01.github.io/minecraft-rapa/Minecraft%20RAPA%20Lite.zip): minimal to connect to servers,
  with no bells and whistles, and using a minimal render distance in Distant Horizons to keep performance ok even in
  potato PCs.

The Minecraft RAPA modpack. NeoForge 1.21.1, built for a small group of friends of friends, trying to bring back some
nostalgia and community, a little of the old feeling of awe you got when first opening the game.

## Installing

You need [Prism Launcher](https://prismlauncher.org/download) and a Minecraft account (duh).

1. Install Prism and log in with your Microsoft account (top right, "Accounts").
2. Click "Add Instance", go to "Import" on the left.
3. Right click and copy one of the links above, paste it in the URL field, and hit import!
4. Hit "Launch". Play!

The first launch asks you if you want to download optional mods. You can leave them at default and just continue.
Subsequent launches Later, if you don't like some of them, you can simply disable them.

The server is already in the multiplayer list, just join!

## Server

Needs Java 25. Set up once, in an empty folder, with the NeoForge version from [`pack.toml`](./pack.toml):

```sh
NEOFORGE=21.1.268
curl -LO "https://maven.neoforged.net/releases/net/neoforged/neoforge/$NEOFORGE/neoforge-$NEOFORGE-installer.jar"
java -jar "neoforge-$NEOFORGE-installer.jar" --installServer
curl -LO https://github.com/packwiz/packwiz-installer-bootstrap/releases/latest/download/packwiz-installer-bootstrap.jar
```

Then run this before every start (put it in the start script), it installs and updates the server side of the pack:

```sh
java -jar packwiz-installer-bootstrap.jar -g -s server https://angelin01.github.io/minecraft-rapa/server/pack.toml
```

Voice chat needs UDP port 24454 open, on top of the game port.

## Development

Built with [packwiz](https://packwiz.infra.link/). The root is the lite pack, `overlays/` overriddes it (`full` for the
eye candy, `dev` for development tools). The rest of the hacky magic and glue is in `pack.sh`:

```sh
./pack.sh build-all              # lite, full, server and dev into dist/
./pack.sh prism                  # the Prism instance zips into dist/prism/
./pack.sh dev                    # serve full + dev on :8080, rebuild on changes
./pack.sh add full mr some-mod   # add a Modrinth mod to overlay "full"
```

Pushing to `master` publishes everything to GitHub Pages: the zips at the root, the packs at `lite/`, `full/` and
`server/`.

Note: `server` is a pseudo-overlay that is generated from full, minus preserve flags.
