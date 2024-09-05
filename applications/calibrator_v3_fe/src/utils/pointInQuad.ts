export type Point = [number, number]
export type Quad = [Point, Point, Point, Point]
export interface RegionType {
  quad: Quad
  color: string
}

export interface CheckPointType {
  status: boolean
  color: string
}

function pointInQuad(p: Point, quad: Quad): boolean {
  // 射线与多边形的边交点数量
  let count = 0

  for (let i = 0; i < quad.length; i++) {
    const p1 = quad[i]
    const p2 = quad[(i + 1) % quad.length] // 当前边的两个顶点

    // 检查射线是否与边相交
    if (p1[1] > p[1] !== p2[1] > p[1]) {
      if (p[0] < ((p2[0] - p1[0]) * (p[1] - p1[1])) / (p2[1] - p1[1]) + p1[0]) {
        count++
      }
    }
    // 检查点是否在边上
    else if (p[1] === p1[1] && p[1] === p2[1]) {
      if ((p1[0] <= p[0] && p[0] <= p2[0]) || (p2[0] <= p[0] && p[0] <= p1[0])) {
        return true
      }
    }
  }

  return count % 2 === 1
}

class PointRegionChecker {
  private excludeRegions: RegionType[]
  private excludeBboxes: [number, number, number, number][]
  private includeRegions: RegionType[]
  private includeBboxes: [number, number, number, number][]
  private inDefault: boolean

  constructor() {
    this.excludeRegions = []
    this.excludeBboxes = []
    this.includeRegions = []
    this.includeBboxes = []
    this.inDefault = true
  }

  setExcludeRegions(excludeRegions: RegionType[]): void {
    this.excludeRegions = excludeRegions
    this.excludeBboxes = excludeRegions.map((region) => [
      Math.min(...region.quad.map((point) => point[0])),
      Math.min(...region.quad.map((point) => point[1])),
      Math.max(...region.quad.map((point) => point[0])),
      Math.max(...region.quad.map((point) => point[1])),
    ])
  }

  setIncludeRegions(includeRegions: RegionType[]): void {
    this.includeRegions = includeRegions
    this.includeBboxes = includeRegions.map((region) => [
      Math.min(...region.quad.map((point) => point[0])),
      Math.min(...region.quad.map((point) => point[1])),
      Math.max(...region.quad.map((point) => point[0])),
      Math.max(...region.quad.map((point) => point[1])),
    ])
  }

  setInDefault(inDefault: boolean): void {
    this.inDefault = inDefault
  }

  checkPoints(points: Point[]): CheckPointType[] {
    const result: CheckPointType[] = []

    for (const point of points) {
      let inExclude = false
      let inInclude = false
      let color = ''

      for (const bbox of this.excludeBboxes) {
        if (
          point[0] >= bbox[0] &&
          point[0] <= bbox[2] &&
          point[1] >= bbox[1] &&
          point[1] <= bbox[3]
        ) {
          if (pointInQuad(point, this.excludeRegions[this.excludeBboxes.indexOf(bbox)].quad)) {
            inExclude = true
            break
          }
        }
      }

      if (inExclude) {
        result.push({
          status: false,
          color: color,
        })
      } else {
        for (const bbox of this.includeBboxes) {
          if (
            point[0] >= bbox[0] &&
            point[0] <= bbox[2] &&
            point[1] >= bbox[1] &&
            point[1] <= bbox[3]
          ) {
            if (pointInQuad(point, this.includeRegions[this.includeBboxes.indexOf(bbox)].quad)) {
              inInclude = true
              color = this.includeRegions[this.includeBboxes.indexOf(bbox)].color
              break
            }
          }
        }

        if (inInclude) {
          result.push({
            status: inInclude,
            color: color,
          })
        } else {
          result.push({
            status: this.inDefault,
            color: color,
          })
        }
      }
    }

    return result
  }

  /**
   * 检查点是否在所划定的区域内
   * @param points 需要检查的点
   * @param regions 划定的区域列表
   */
  checkPointsInRegions(points: any, regions: any, defaultInArea: boolean) {
    const inCludePoints: any = []
    const exCludRegions: any = []
    regions.forEach((item: any) => {
      const quad = item.points.map((i) => [i.x, i.y])
      if (item.area_included) {
        inCludePoints.push({
          quad,
          color: item.zoneColor,
        })
      } else {
        exCludRegions.push({
          quad,
          color: item.zoneColor,
        })
      }
    })
    this.setExcludeRegions(exCludRegions)
    this.setIncludeRegions(inCludePoints)
    this.setInDefault(defaultInArea)
    const result = this.checkPoints(points) as CheckPointType[]
    return result
  }
}

export const pointRegionChecker = new PointRegionChecker()
