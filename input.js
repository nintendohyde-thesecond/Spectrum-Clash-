window.matchesInputKey = function matchesInputKey(event, configuredKey) {
  if (configuredKey === "Space") {
    return event.code === "Space" || event.key === " ";
  }

  if (configuredKey === "Control") {
    return event.key === "Control" || event.code === "ControlLeft" || event.code === "ControlRight";
  }

  if (configuredKey === "ShiftRight") {
    return event.code === "ShiftRight" || (event.key === "Shift" && event.location === 2);
  }

  if (configuredKey === "ShiftLeft") {
    return event.code === "ShiftLeft" || (event.key === "Shift" && event.location === 1);
  }

  return event.key === configuredKey || event.key.toLowerCase() === configuredKey.toLowerCase();
}

window.normalizeInputKey = function normalizeInputKey(event) {
  if (event.code === "Space" || event.key === " ") {
    return "Space";
  }

  if (event.key === "Control") {
    return "Control";
  }

  if (event.key === "Shift") {
    if (event.location === 1) return "ShiftLeft";
    if (event.location === 2) return "ShiftRight";
  }

  if (event.code === "ShiftLeft") {
    return "ShiftLeft";
  }

  if (event.code === "ShiftRight") {
    return "ShiftRight";
  }

  if (event.code === "ControlLeft" || event.code === "ControlRight") {
    return "Control";
  }

  return event.key;
}

window.formatControlKey = function formatControlKey(keyValue) {
  if (!keyValue) {
    return "Set Key";
  }

  if (keyValue === "Space") {
    return "SPACE";
  }

  if (keyValue === "Control") {
    return "CTRL";
  }

  if (keyValue === "ShiftLeft") {
    return "L-SHIFT";
  }

  if (keyValue === "ShiftRight") {
    return "R-SHIFT";
  }

  return keyValue.length === 1 ? keyValue.toUpperCase() : keyValue;
}
