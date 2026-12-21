const $MapItem = Java.loadClass('net.minecraft.world.item.MapItem');
const $DataComponents = Java.loadClass('net.minecraft.core.component.DataComponents');

const STARTER_ATLAS_KEY = 'starter_atlas';

ServerEvents.recipes(event => {
  event.remove({ id: 'minecraft:map' });
  event.shaped('4x minecraft:map', [
    ' P ',
    'PIP',
    ' P '
  ], {
    P: 'minecraft:paper',
    I: 'minecraft:ink_sac'
  }).id('rapa:minecraft/map');
});

PlayerEvents.loggedIn(event => {
  const player = event.player;
  if (player.persistentData.getBoolean(STARTER_ATLAS_KEY)) {
    return;
  }
  player.persistentData.putBoolean(STARTER_ATLAS_KEY, true);
  const map = $MapItem.create(player.level, player.blockX, player.blockZ, 1, true, false);
  const mapId = map.get($DataComponents.MAP_ID).id();
  player.give(Item.of(`map_atlases:atlas[map_atlases:map_collection={vanilla:[I;${mapId}]},map_atlases:empty_maps={vanilla:8}]`));
});
