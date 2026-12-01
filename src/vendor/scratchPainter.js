// Adapted from connesc/scratchcard, lib/painter.js.
// Copyright (c) 2015 Cédric Connes. MIT license in scratchcard-LICENSE.txt.
// ES module functions retain the upstream round point and continuous stroke.
export function drawPoint(context, point, thickness) {
  const radius = thickness / 2
  const brush = context.createRadialGradient(point.x, point.y, 0, point.x, point.y, radius)
  brush.addColorStop(0, 'rgba(0,0,0,1)')
  brush.addColorStop(0.68, 'rgba(0,0,0,1)')
  brush.addColorStop(1, 'rgba(0,0,0,0)')
  context.fillStyle = brush
  context.globalCompositeOperation = 'destination-out'
  context.beginPath()
  context.arc(point.x, point.y, thickness / 2, 0, 2 * Math.PI)
  context.fill()
}

export function drawLine(context, start, end, thickness) {
  const distance = Math.hypot(end.x - start.x, end.y - start.y)
  const steps = Math.max(1, Math.ceil(distance / (thickness / 8)))
  for (let i = 0; i <= steps; i++) {
    drawPoint(context, { x: start.x + (end.x - start.x) * i / steps, y: start.y + (end.y - start.y) * i / steps }, thickness)
  }
}
