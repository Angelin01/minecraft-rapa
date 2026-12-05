let $EnchantmentHelper = Java.loadClass('net.minecraft.world.item.enchantment.EnchantmentHelper');

const LOOT_FORBIDDEN_ENCHANTMENTS = [
  'nova_structures:boss_behaviour',
  'nova_structures:shulker_boss',
  'nova_structures:shulker_miniboss'
];

const LOOT_FORBIDDEN_ENCHANTMENT_NAMESPACES = [
  'spectrum'
];

const NON_EQUIPMENT_LOOT = [
  LootType.CHEST,
  LootType.BLOCK,
  LootType.ENTITY,
  LootType.FISHING,
  LootType.ARCHAEOLOGY,
  LootType.GIFT,
  LootType.VAULT,
  LootType.SHEARING,
  LootType.PIGLIN_BARTER
];

function isLootForbidden(id) {
  return LOOT_FORBIDDEN_ENCHANTMENTS.includes(id) || LOOT_FORBIDDEN_ENCHANTMENT_NAMESPACES.includes(id.split(':')[0]);
}

LootJS.modifiers(event => {
  event.addTableModifier(NON_EQUIPMENT_LOOT).modifyLoot(ItemFilter.ANY, item => {
    $EnchantmentHelper.updateEnchantments(item, enchantments => {
      enchantments.removeIf(holder => isLootForbidden(holder.getRegisteredName()));
    });
    if (item.id == 'minecraft:enchanted_book' && $EnchantmentHelper.getEnchantmentsForCrafting(item).isEmpty()) {
      return Item.of('minecraft:book');
    }
    return item;
  });
});
