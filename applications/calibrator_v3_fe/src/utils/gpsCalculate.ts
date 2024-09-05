import * as THREE from 'three'

/**
 * 计算 heading diff.
 * @param {THREE.Vector3} gpsP1 坐标原点的 gps 坐标.
 * @param {THREE.Vector3} gpsP2 x 轴正半轴上的任意一点.
 * @returns x 轴和正北方向的夹角.
 */
function getHeadingDiff(gpsP1: any, gpsP2: any): any {
  const lonA = THREE.MathUtils.degToRad(gpsP1.x)
  const latA = THREE.MathUtils.degToRad(gpsP1.y)
  const lonB = THREE.MathUtils.degToRad(gpsP2.x)
  const latB = THREE.MathUtils.degToRad(gpsP2.y)
  const dLon = lonB - lonA
  const y = Math.sin(dLon) * Math.cos(latB)
  const x = Math.cos(latA) * Math.sin(latB) - Math.sin(latA) * Math.cos(latB) * Math.cos(dLon)
  const brng = THREE.MathUtils.radToDeg(Math.atan2(y, x))
  return (brng + 360) % 360
}

/**
 * 将雷达坐标转换成 gps 坐标.
 * @param {THREE.Vector3} lidarCoord 雷达坐标.
 * @param {THREE.Matrix3} lidar2GpsMat 雷达转 GPS 矩阵.
 * @param {THREE.Vector3} gpsOffset 雷达转 gps 偏移向量.
 * @param {number} gpsScale 雷达转 gps 放大系数.
 * @return {THREE.Vector3} gps 坐标.
 */
function lidar2Gps(lidarCoord: any, lidar2GpsMat: any, gpsOffset: any, gpsScale: any): any {
  const gpsData = lidarCoord.applyMatrix3(lidar2GpsMat)
  let gps = gpsData.divideScalar(gpsScale)
  gps = gps.add(gpsOffset)
  return gps
}

/**
 * 根据雷达转 gps 信息计算 heading diff, 即 x 轴和正北方向夹角.
 * @param {Array} lidar2GpsMat 3x3 矩阵.
 * @param {Array} gpsOffset 1x2 偏移向量.
 * @param {number} gpsScale 放大系数.
 */
export function calcHeadingDiff(
  lidar2GpsMat: Array<any>,
  gpsOffset: Array<any>,
  gpsScale: any
): any {
  const point1 = new THREE.Vector3(0, 0, 1)
  const point2 = new THREE.Vector3(50, 0, 1)
  const lidar2GpsThreeMat = new THREE.Matrix3()
  lidar2GpsThreeMat.set(...lidar2GpsMat[0], ...lidar2GpsMat[1], ...lidar2GpsMat[2])
  const gpsOffsetThree = new THREE.Vector3(gpsOffset[0], gpsOffset[1], 0)
  const gps1 = lidar2Gps(point1, lidar2GpsThreeMat, gpsOffsetThree, gpsScale)
  const gps2 = lidar2Gps(point2, lidar2GpsThreeMat, gpsOffsetThree, gpsScale)
  const headingDiff = getHeadingDiff(gps1, gps2)
  return headingDiff
}
