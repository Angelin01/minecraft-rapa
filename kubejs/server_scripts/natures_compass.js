ServerEvents.recipes(event => {
  event.remove({ id: 'naturescompass:natures_compass' });
  event.shaped('naturescompass:naturescompass', [
    'MBR',
    'WXA',
    'SCF'
  ], {
    X: 'minecraft:compass',
    M: '#c:mushrooms',
    B: 'minecraft:bamboo',
    R: 'natures_spirit:redwood_log',
    W: 'natures_spirit:wisteria_log',
    A: 'minecraft:acacia_log',
    S: 'minecraft:snowball',
    C: 'minecraft:cactus',
    F: 'yungscavebiomes:frost_lily'
  }).id('rapa:naturescompass/naturescompass');
});
