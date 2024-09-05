export interface Point {
  x: number
  y: number
}
function orientation(p: Point, q: Point, r: Point): number {
  const val = (q.y - p.y) * (r.x - q.x) - (q.x - p.x) * (r.y - q.y)
  if (val === 0) {
    return 0 // 点 p、q、r 共线
  } else if (val > 0) {
    return 1 // 逆时针方向
  } else {
    return 2 // 顺时针方向
  }
}
export function convexHull(points: Point[]): Point[] {
  const n = points.length
  if (n < 3) {
    return [] // 如果点的数量小于 3，无法构成凸包
  }
  const hull: Point[] = []
  let l = 0
  for (let i = 1; i < n; i++) {
    if (points[i].x < points[l].x) {
      l = i // 找到最左下的点作为起点
    }
  }
  let p = l
  let q: number
  do {
    hull.push(points[p])
    q = (p + 1) % n
    for (let i = 0; i < n; i++) {
      if (orientation(points[p], points[i], points[q]) === 2) {
        q = i // 找到下一个顺时针方向的点
      }
    }
    p = q
  } while (p !== l)
  return hull
}

export function unique(arr: any[]) {
  // 因对象特别，分出数组中的对象单独去重
  let objArr = arr.filter((item) => {
    return Object.prototype.toString.call(item) === '[object Object]'
  })
  let otherTypeArr = arr.filter((item) => {
    return Object.prototype.toString.call(item) !== '[object Object]'
  })
  // 数组及简单类型处理
  const obj = {}
  otherTypeArr = otherTypeArr.filter((item, index) => {
    const newItem = item + JSON.stringify(item)
    return obj.hasOwnProperty(newItem) ? false : (obj[newItem] = true)
  })
  // 对象类型处理
  if (objArr.length !== 0) {
    // 将数组对象转成数组字符串
    const objToStrArr: any[] = []
    let keyArr = []
    let key = ''
    let currentObj = {}
    let currentStr = ''
    objArr.forEach((item) => {
      // 对象属性排序
      keyArr = []
      for (key in item) {
        keyArr.push(key)
      }
      keyArr.sort() // 降序
      currentObj = {}
      keyArr.forEach((ele) => {
        // @ts-ignore
        currentObj[ele] = item[ele]
      })
      currentStr = JSON.stringify(currentObj)
      // 去除空格及\t空白字符
      currentStr = currentStr.replace(/(\s|[\\t])/g, '')
      objToStrArr.push(currentStr)
    })
    objToStrArr.sort()
    const tmepArr: any[] = []
    // 数组去重
    objToStrArr.forEach((item, i) => {
      // @ts-ignore
      if (item !== tmepArr[tmepArr.length - 1]) {
        tmepArr.push(item)
      }
    })
    // @ts-ignore
    const resultArr = []
    // 新数组字符串转成数组对象
    // @ts-ignore
    tmepArr.forEach((item) => {
      resultArr.push(JSON.parse(item))
    })
    // @ts-ignore
    objArr = resultArr
  }
  return [...otherTypeArr, ...objArr]
}

export function sort2DPoints(points: Point[]): Point[] {
  // 找到最左下角的点作为起点
  let startPointIndex = 0
  for (let i = 1; i < points.length; i++) {
    if (
      points[i].y < points[startPointIndex].y ||
      (points[i].y === points[startPointIndex].y && points[i].x < points[startPointIndex].x)
    ) {
      startPointIndex = i
    }
  }
  // 以起点为基准，计算每个点相对于起点的极角
  const angles: number[] = []
  for (let i = 0; i < points.length; i++) {
    if (i === startPointIndex) {
      angles.push(0) // 起点的极角为0
    } else {
      const dx = points[i].x - points[startPointIndex].x
      const dy = points[i].y - points[startPointIndex].y
      const angle = Math.atan2(dy, dx) // 计算极角
      angles.push(angle)
    }
  }
  // 根据极角进行排序
  const sortedIndices = angles.map((_, i) => i).sort((a, b) => angles[a] - angles[b])
  // 按顺时针顺序返回点集
  const sortedPoints: Point[] = []
  for (const index of sortedIndices) {
    sortedPoints.push(points[index])
  }
  return sortedPoints
}
