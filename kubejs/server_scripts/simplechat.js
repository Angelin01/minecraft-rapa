PlayerEvents.chat(event => {
  if (!event.message.startsWith('!')) {
    console.info(`[L] ${event.username}: ${event.message}`);
  }
});
