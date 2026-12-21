const ENVELOPE_CLOUDS = [
  ['aether:cold_aercloud', 2],
  ['aether:golden_aercloud', 4],
  ['aether:blue_aercloud', 6]
];

ServerEvents.recipes(event => {
  event.remove({ id: /^aeronautics:(deploying\/deploying_envelope_[a-z_]+|[a-z_]+_envelope)$/ });
  for (let [cloud, count] of ENVELOPE_CLOUDS) {
    event.shaped(Item.of('aeronautics:white_envelope', count), [
      'WCW',
      'RCR'
    ], {
      W: 'minecraft:white_wool',
      C: cloud,
      R: '#c:rods/wooden'
    }).id(`rapa:aeronautics/white_envelope_from_${cloud.split(':')[1]}`);
  }

  event.remove({ id: 'aeronautics:propeller_bearing' });
  event.shaped('aeronautics:propeller_bearing', [
    ' A ',
    ' Z ',
    ' B '
  ], {
    A: '#minecraft:wooden_slabs',
    Z: 'aether:zanite_gemstone',
    B: 'create:brass_casing'
  }).id('rapa:aeronautics/propeller_bearing');

  event.remove({ id: 'aeronautics:gyroscopic_propeller_bearing' });
  event.shaped('aeronautics:gyroscopic_propeller_bearing', [
    ' A ',
    'EGE',
    ' B '
  ], {
    A: '#minecraft:wooden_slabs',
    E: 'aether:enchanted_gravitite',
    G: 'simulated:gyroscopic_mechanism',
    B: 'create:brass_casing'
  }).id('rapa:aeronautics/gyroscopic_propeller_bearing');

  event.remove({ id: 'aeronautics:smart_propeller' });
  event.shaped('aeronautics:smart_propeller', [
    ' P ',
    'EGE',
    ' B '
  ], {
    P: 'create:propeller',
    E: 'aether:enchanted_gravitite',
    G: 'simulated:gyroscopic_mechanism',
    B: 'create:brass_casing'
  }).id('rapa:aeronautics/smart_propeller');

  event.remove({ id: 'simulated:altitude_sensor' });
  event.shaped('simulated:altitude_sensor', [
    'P',
    'Z',
    'A'
  ], {
    P: 'minecraft:paper',
    Z: 'aether:zanite_gemstone',
    A: 'create:andesite_casing'
  }).id('rapa:simulated/altitude_sensor');

  event.remove({ id: 'simulated:gimbal_sensor' });
  event.shaped('simulated:gimbal_sensor', [
    'C ',
    'GZ',
    'B '
  ], {
    C: 'minecraft:compass',
    G: 'simulated:gyroscopic_mechanism',
    Z: 'aether:zanite_gemstone',
    B: 'create:brass_casing'
  }).id('rapa:simulated/gimbal_sensor');

  event.remove({ id: 'simulated:navigation_table' });
  event.shaped('simulated:navigation_table', [
    'S ',
    'PZ',
    'B '
  ], {
    S: 'create:brass_sheet',
    P: 'create:precision_mechanism',
    Z: 'aether:zanite_gemstone',
    B: 'create:brass_casing'
  }).id('rapa:simulated/navigation_table');

  event.remove({ id: 'aeronautics:adjustable_burner' });
  event.shaped('aeronautics:adjustable_burner', [
    'S S',
    'SHS',
    'ARA'
  ], {
    S: '#c:plates/iron',
    H: 'create:empty_blaze_burner',
    A: 'create:andesite_alloy',
    R: '#c:dusts/redstone'
  }).id('rapa:aeronautics/adjustable_burner');

  event.remove({ id: 'aeronautics:aviators_goggles' });
  event.shapeless('aeronautics:aviators_goggles', [
    '#c:leathers',
    'create:goggles',
    'aether:zanite_gemstone'
  ]).id('rapa:aeronautics/aviators_goggles');
});
