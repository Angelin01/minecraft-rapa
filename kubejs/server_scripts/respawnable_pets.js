const $RespawnablePets = Java.loadClass('moriyashiine.respawnablepets.common.RespawnablePets');

const FIRST_TAME_KEY = 'respawnable_pets_first_tame';

NativeEvents.onEvent('net.neoforged.neoforge.event.entity.living.AnimalTameEvent', event => {
  const player = event.tamer;
  if (player.persistentData.getBoolean(FIRST_TAME_KEY)) {
    return;
  }
  player.persistentData.putBoolean(FIRST_TAME_KEY, true);
  player.give('respawnablepets:etheric_gem');
  player.tell([
    'You just tamed your first pet! Use the ',
    Text.aqua('Etheric Gem'),
    ' you just got on it to make it respawn when you go to sleep!'
  ]);
});

NativeEvents.onEvent('net.neoforged.neoforge.event.entity.player.PlayerWakeUpEvent', event => {
  const player = event.entity;
  if (player.level.clientSide) {
    return;
  }
  $RespawnablePets.respawnPets(player);
});
