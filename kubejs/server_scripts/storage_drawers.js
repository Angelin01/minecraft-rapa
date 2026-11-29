const COPPER = 'minecraft:copper_ingot';
const ZINC = 'create:zinc_ingot';

const STORAGE_TIERS = [
  ['obsidian',  'minecraft:obsidian',        'storagedrawers:upgrade_template',          COPPER],
  ['copper',    'minecraft:copper_ingot',    'storagedrawers:obsidian_storage_upgrade',  COPPER],
  ['iron',      'minecraft:iron_ingot',      'storagedrawers:copper_storage_upgrade',    ZINC  ],
  ['gold',      'minecraft:gold_ingot',      'storagedrawers:iron_storage_upgrade',      COPPER],
  ['emerald',   'minecraft:emerald',         'storagedrawers:gold_storage_upgrade',      COPPER],
  ['diamond',   'minecraft:diamond',         'storagedrawers:emerald_storage_upgrade',   COPPER],
  ['netherite', 'minecraft:netherite_ingot', 'storagedrawers:diamond_storage_upgrade',   COPPER]
];

const UPGRADE_KEY = {
  S: '#c:rods/wooden',
  C: COPPER,
  U: 'storagedrawers:upgrade_template'
};

const CONTROLLER_KEY = {
  T: 'minecraft:stone',
  C: COPPER,
  D: '#storagedrawers:drawers'
};

ServerEvents.recipes(event => {
  const replace = (id, count, pattern, base, key) => {
    event.remove({ id: id });
    event.shaped(Item.of(id, count), pattern, Object.assign({}, base, key)).id(id);
  };

  replace('storagedrawers:upgrade_template', 4, [
    'SCS',
    'SDS',
    'SCS'
  ], {}, { S: '#c:rods/wooden', C: COPPER, D: '#storagedrawers:drawers' });

  for (let [tier, material, previous, plating] of STORAGE_TIERS) {
    replace(`storagedrawers:${tier}_storage_upgrade`, 1, [
      'SCS',
      'MUM',
      'SCS'
    ], UPGRADE_KEY, { C: plating, M: material, U: previous });
  }

  replace('storagedrawers:one_stack_upgrade', 1, [
    'SCS',
    'FUF',
    'SCS'
  ], UPGRADE_KEY, { F: 'minecraft:flint' });

  replace('storagedrawers:illumination_upgrade', 8, [
    'GCG',
    'SUS',
    'GCG'
  ], UPGRADE_KEY, { G: '#c:dusts/glowstone' });

  replace('storagedrawers:redstone_upgrade', 1, [
    'RCR',
    'SUS',
    'RCR'
  ], UPGRADE_KEY, { R: '#c:dusts/redstone' });

  replace('storagedrawers:min_redstone_upgrade', 1, [
    'SSS',
    'CUC',
    'RRR'
  ], UPGRADE_KEY, { R: '#c:dusts/redstone' });

  replace('storagedrawers:max_redstone_upgrade', 1, [
    'RRR',
    'CUC',
    'SSS'
  ], UPGRADE_KEY, { R: '#c:dusts/redstone' });

  replace('storagedrawers:compacting_drawers_3', 1, [
    'TCT',
    'PDP',
    'TIT'
  ], CONTROLLER_KEY, { P: 'minecraft:piston', I: 'minecraft:iron_ingot' });

  replace('storagedrawers:controller', 1, [
    'TCT',
    'RDR',
    'TXT'
  ], CONTROLLER_KEY, { R: 'minecraft:comparator', X: 'minecraft:diamond' });

  replace('storagedrawers:controller_io', 1, [
    'TCT',
    'RDR',
    'TGT'
  ], CONTROLLER_KEY, { R: 'minecraft:comparator', G: 'minecraft:gold_ingot' });
});
