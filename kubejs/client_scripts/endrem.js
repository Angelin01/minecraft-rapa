ItemEvents.modifyTooltips(event => {
  event.add('/^endrem:.*_eye$/', [Text.of('Use this to get to ').gray().append(Text.lightPurple('The End'))]);
});
