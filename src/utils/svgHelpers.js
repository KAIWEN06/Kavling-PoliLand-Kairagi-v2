export function getPolygon(id) {
  return document.getElementById(id);
}

export function paintPolygon(id, color) {
  const polygon = getPolygon(id);

  if (!polygon) return;

  polygon.style.fill = color;
}

export function strokePolygon(id, color = "#ffffff", width = 1) {
  const polygon = getPolygon(id);

  if (!polygon) return;

  polygon.style.stroke = color;
  polygon.style.strokeWidth = width;
}

export function resetPolygon(id, color) {
  const polygon = getPolygon(id);

  if (!polygon) return;

  polygon.style.fill = color;
  polygon.style.stroke = "#ffffff";
  polygon.style.strokeWidth = 1;
}

export function highlightPolygon(id) {
  const polygon = getPolygon(id);

  if (!polygon) return;

  polygon.style.stroke = "#2196F3";
  polygon.style.strokeWidth = 3;
}

export function animatePolygon(id) {
  const polygon = getPolygon(id);

  if (!polygon) return;

  polygon.style.transition = "fill .25s, stroke .25s, opacity .25s";
}

export function setOpacity(id, value) {
  const polygon = getPolygon(id);

  if (!polygon) return;

  polygon.style.opacity = value;
}
