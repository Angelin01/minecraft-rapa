function tagViaRomanaRoads(event) {
  event.add('kubejs:via_romana_roads', [
    /^[a-z0-9_.-]+:([a-z0-9_]+\/)*[a-z0-9_]*(cobblestone|bricks|tiles|polished_|smooth_|cut_|concrete|pavement|_road|_path|planks)[a-z0-9_]*$/,
    'minecraft:gravel',
    'minecraft:dirt_path',
    'minecraft:packed_mud'
  ]);
  event.remove('kubejs:via_romana_roads', /(wall|fence|gate|door|button|pressure_plate|sign|carpet|wool|pane|bars|window|lamp|lantern|vertical_slab|shelf|cabinet|drawer|table|chair|bench|crate|rack|counter|board|post|beam|pillar|column|chest|barrel|_bed|frame|ladder|potted|infested|powder|glazed|leaves|sapling|_rail|chimney|plushie|vine|sugar_cane|corner_trim)/);
}

ServerEvents.tags('block', tagViaRomanaRoads);
ServerEvents.tags('item', tagViaRomanaRoads);
