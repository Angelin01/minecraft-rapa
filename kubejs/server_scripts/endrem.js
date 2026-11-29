const $VillagerProfession = Java.loadClass('net.minecraft.world.entity.npc.VillagerProfession');
const $BasicItemListing = Java.loadClass('net.neoforged.neoforge.common.BasicItemListing');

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
  if (event.type != $VillagerProfession.FARMER) {
    return;
  }
  event.trades.get(5).add(new $BasicItemListing(
    Item.of('minecraft:emerald_block'),
    Item.of('minecraft:emerald', 32),
    Item.of('endrem:potato_eye'),
    1, 30, 0.05
  ));
});
