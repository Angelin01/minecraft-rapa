const $VillagerProfession = Java.loadClass('net.minecraft.world.entity.npc.VillagerProfession');
const $BasicItemListing = Java.loadClass('net.neoforged.neoforge.common.BasicItemListing');

const RUMOR_TABLE = 'kubejs:endrem/rumor_book';

const MAP_SEARCH_RADIUS = 300;
const SEALED_TALE_WEIGHT = 3;

const EYE_MAPS = [
  [3, 'betterdeserttemples:desert_temple', 'Map to a Forgotten Temple', 14],
  [3, 'betterjungletemples:jungle_temple', 'Map to an Overgrown Temple', 16]
];

const eyeMap = (structure, name) => Item.of(`supplementaries:cartographers_quill[${[
  'supplementaries:quill_decoration="minecraft:red_x"',
  `supplementaries:quill_search_radius=${MAP_SEARCH_RADIUS}`,
  'supplementaries:quill_zoom=2',
  `supplementaries:quill_structure="${structure}"`,
  'supplementaries:quill_skip_known=true',
  `custom_name='{"translate":"${name}"}'`
].join(',')}]`);

const sealedTale = () => {
  const tale = Item.of('minecraft:paper[enchantment_glint_override=true]');
  tale.setCustomName(Text.gold('Sealed Tale').italic(false));
  tale.setCustomData({ rumor: true });
  return tale;
};

const BOSS_EYES = {
  'aether:valkyrie_queen': 'endrem:aether_eye',
  'twilightforest:ur_ghast': 'endrem:evil_eye',
  'twilightforest:lich': 'endrem:undead_eye',
  'bosses_of_mass_destruction:lich': 'endrem:cryptic_eye'
};

ServerEvents.recipes(event => {
  event.remove({ id: 'endrem:witch_eye' });
  event.remove({ id: 'endrem:undead_eye' });
});

EntityEvents.death(event => {
  const eye = BOSS_EYES[String(event.entity.type)];
  if (!eye) {
    return;
  }
  const killer = event.source.player;
  if (killer) {
    killer.give(eye);
  } else {
    event.entity.spawnAtLocation(Item.of(eye));
  }
});

NativeEvents.onEvent('net.neoforged.neoforge.event.village.VillagerTradesEvent', event => {
  if (event.type == $VillagerProfession.FARMER) {
    event.trades.get(5).add(new $BasicItemListing(
      Item.of('minecraft:emerald_block'),
      Item.of('minecraft:emerald', 32),
      Item.of('endrem:potato_eye'),
      1, 30, 0.05
    ));
  }
  if (event.type == $VillagerProfession.CARTOGRAPHER) {
    for (let [level, structure, name, cost] of EYE_MAPS) {
      event.trades.get(level).add(new $BasicItemListing(
        Item.of('minecraft:emerald', cost),
        Item.of('minecraft:compass'),
        eyeMap(structure, name),
        12, 10, 0.2
      ));
    }
  }
});

NativeEvents.onEvent('net.neoforged.neoforge.event.village.WandererTradesEvent', event => {
  for (let i = 0; i < SEALED_TALE_WEIGHT; i++) {
    event.genericTrades.add(new $BasicItemListing(Item.of('minecraft:emerald', 4), sealedTale(), 1, 1, 0.05));
  }
});

ItemEvents.rightClicked('minecraft:paper', event => {
  if (!event.item.customData.getBoolean('rumor')) {
    return;
  }
  event.item.shrink(1);
  event.server.runCommandSilent(`execute as ${event.player.username} at @s run loot give @s loot ${RUMOR_TABLE}`);
  event.player.playNotifySound('minecraft:item.book.page_turn', 'players', 1, 1);
  event.cancel();
});
