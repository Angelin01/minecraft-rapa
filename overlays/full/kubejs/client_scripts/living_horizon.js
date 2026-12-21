const $LivingHorizonScreenInitPost = Java.loadClass('net.neoforged.neoforge.client.event.ScreenEvent$Init$Post');

function removeLivingHorizonSettingsButton(event) {
  let buttons = event.getListenersList().stream().filter(widget => {
    if (!widget.getMessage) {
      return false;
    }
    let contents = widget.getMessage().getContents();
    return contents.getKey != null && contents.getKey() == 'livinghorizon.options.open';
  }).toList();
  buttons.forEach(button => event.removeListener(button));
}

NativeEvents.onEvent('lowest', $LivingHorizonScreenInitPost, removeLivingHorizonSettingsButton);
