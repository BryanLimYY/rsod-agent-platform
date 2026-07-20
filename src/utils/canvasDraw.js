/**
 * @param {CanvasRenderingContext2D} ctx - Canvas drawing context
 * @param {Object} bbox - Coordinate object {x1, y1, x2, y2}
 * @param {string} className - Detected object class from Roboflow dataset
 * @param {number} confidence - Model confidence score (0 ~ 1)
 * @param {boolean} isDanger - Flag for high-risk objects
 */

export function drawBbox(ctx, bbox, className, confidence, isDanger) {
  let color = "#00ff44";
  if (isDanger) color = "#ff2222";
  else if (confidence < 0.7) color = "#ffcc00";

  const { x1, y1, x2, y2 } = bbox;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);

  ctx.fillStyle = color;
  ctx.font = "14px Arial";
  const text = `${className} ${(confidence * 100).toFixed(0)}%`;
  ctx.fillText(text, x1 + 4, y1 - 6);
}

export function cocoToCanvasBbox(cocoBbox) {
  const [x, y, w, h] = cocoBbox;
  return {
    x1: x,
    y1: y,
    x2: x + w,
    y2: y + h,
  };
}
