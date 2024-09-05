/**
 * 检查某个point是否在多边形ROI范围内
 */
function pointInPolygon(px, py, polygon) {
  let inside = false
  if (px > polygon.maxX || px < polygon.minX) return inside
  if (py > polygon.maxY || py < polygon.minY) return inside

  const points = polygon.points
  const n = points.length
  let p1x = points[0].x
  let p1y = points[0].y

  for (let i = 1; i <= n; i++) {
    const p2x = points[i % n].x
    const p2y = points[i % n].y
    if (py > Math.min(p1y, p2y) && py <= Math.max(p1y, p2y) && px <= Math.max(p1x, p2x)) {
      if (p1y !== p2y) {
        const xinters = ((py - p1y) * (p2x - p1x)) / (p2y - p1y) + p1x
        if (p1x === p2x || px <= xinters) {
          inside = !inside
        }
      }
    }
    p1x = p2x
    p1y = p2y
  }

  return inside
}

self.onmessage = (event) => {
  console.log(event)
  const { polygons, pointNum, attribute } = event.data
  console.log(polygons, pointNum, attribute)
  const tempAttribute = new Float32Array(pointNum * 3) // 根据点的数量创建新的数组

  // 找出每个多边形的xy最大最小值范围
  let range = {}
  const _polygons = polygons.map((p, index) => {
    let minX = p[0].x,
      minY = p[0].y,
      maxX = p[0].x,
      maxY = p[0].y
    for (let m = 1; m < p.length; m++) {
      if (p[m].x < minX) minX = p[m].x
      if (p[m].x > maxX) maxX = p[m].x
      if (p[m].y < minY) minY = p[m].y
      if (p[m].y > maxY) maxY = p[m].y
    }
    if (index === 0) {
      range = {
        minX,
        minY,
        maxX,
        maxY,
      }
    } else {
      if (minX < range.minX) range.minX = minX
      if (maxX > range.maxX) range.maxX = maxX
      if (minY < range.minY) range.minY = minY
      if (maxY > range.maxY) range.maxY = maxY
    }

    return {
      minX,
      minY,
      maxX,
      maxY,
      points: p,
    }
  })

  for (let i = 0; i < pointNum; i++) {
    const x = attribute.array[i * 3]
    const y = attribute.array[i * 3 + 1]

    tempAttribute[i * 3] = x
    tempAttribute[i * 3 + 1] = y

    let _isIn = false

    if (x >= range.minX && x < range.maxX && y >= range.minY && y <= range.maxY) {
      for (let j = 0; j < _polygons.length; j++) {
        if (pointInPolygon(x, y, _polygons[j])) {
          _isIn = true
          break
        }
      }
    }
    if (!_isIn) {
      attribute.array[i * 3] = 0
      attribute.array[i * 3 + 1] = 0
      attribute.array[i * 3 + 2] = 0
    }
  }
  console.log(attribute)
  self.postMessage({ array: JSON.parse(JSON.stringify(attribute)) })
}
