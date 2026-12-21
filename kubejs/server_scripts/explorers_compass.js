const FOSSIL_PARTS = ['creeper', 'villager', 'chicken', 'ocelot', 'wolf', 'sheep', 'guardian'];

ServerEvents.tags('item', event => {
  for (let fossil of FOSSIL_PARTS) {
    event.add('rapa:fossil_parts', `betterarcheology:${fossil}_fossil_head`);
    event.add('rapa:fossil_parts', `betterarcheology:${fossil}_fossil_body`);
  }
});

ServerEvents.recipes(event => {
  event.remove({ id: 'explorerscompass:explorers_compass' });
  event.shaped('explorerscompass:explorerscompass', [
    'PWT',
    'MXG',
    'FSD'
  ], {
    X: 'minecraft:compass',
    P: '#minecraft:decorated_pot_sherds',
    W: 'minecraft:cobweb',
    T: 'minecraft:trial_key',
    M: 'minecraft:mossy_stone_bricks',
    G: ['spectrum:topaz_shard', 'spectrum:citrine_shard'],
    F: '#rapa:fossil_parts',
    S: 'minecraft:chiseled_sandstone',
    D: '#c:music_discs'
  }).id('rapa:explorerscompass/explorerscompass');
});
