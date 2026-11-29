const ORE_METALS = [
  ['iron', 'minecraft:iron_ingot', 1],
  ['gold', 'minecraft:gold_ingot', 2],
  ['copper', 'minecraft:copper_ingot', 1],
  ['zinc', 'create:zinc_ingot', 1]
];

const MIXING_TIERS = [
  ['heated', { tag: 'minecraft:coals' }, 8, 0.25],
  ['superheated', { item: 'create:limestone' }, 10, 0.5]
];

const SLAG_WASHING = [
  ['minecraft:iron_nugget', 2, 0.5],
  ['create:copper_nugget', 2, 0.5],
  ['minecraft:gold_nugget', 1, 0.25],
  ['create:zinc_nugget', 1, 0.25],
  ['minecraft:lapis_lazuli', 1, 0.03],
  ['minecraft:emerald', 1, 0.005],
  ['minecraft:diamond', 1, 0.005]
];

const repeat = (value, times) => {
  let values = [];
  for (let i = 0; i < times; i++) {
    values.push(value);
  }
  return values;
};

ServerEvents.recipes(event => {
  for (let [metal, ingot, xp] of ORE_METALS) {
    let crushed = `create:crushed_raw_${metal}`;

    event.custom({
      type: 'create:crushing',
      ingredients: [{ tag: `c:raw_materials/${metal}` }],
      results: [
        { id: crushed },
        { id: crushed, chance: 0.4 },
        { id: 'create:experience_nugget', count: xp, chance: 0.75 }
      ],
      processing_time: 400
    }).id(`create:crushing/raw_${metal}`);

    event.custom({
      type: 'create:crushing',
      ingredients: [{ tag: `c:storage_blocks/raw_${metal}` }],
      results: [
        { id: crushed, count: 12 },
        { id: crushed, chance: 0.6 },
        { id: 'create:experience_nugget', count: 9 * xp, chance: 0.75 }
      ],
      processing_time: 400
    }).id(`create:crushing/raw_${metal}_block`);

    for (let [heat, reagent, ingots, slagChance] of MIXING_TIERS) {
      event.custom({
        type: 'create:mixing',
        ingredients: repeat({ item: crushed }, 7).concat([reagent]),
        results: [
          { id: ingot, count: ingots },
          { id: 'kubejs:slag', chance: slagChance }
        ],
        heat_requirement: heat
      }).id(`kubejs:mixing/${metal}_ingots_${heat}`);
    }
  }

  event.custom({
    type: 'create:splashing',
    ingredients: [{ item: 'kubejs:slag' }],
    results: SLAG_WASHING.map(output => ({ id: output[0], count: output[1], chance: output[2] }))
  }).id('kubejs:splashing/slag');
});
