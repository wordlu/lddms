import { Quaternion, Euler, Matrix4, Vector3, Matrix3 } from 'three'
import SVD from './svd'

/**
 * @typedef {Object} FittedPlane
 * @property {Array} plane - The plane parame array.
 * @property {Array} centroid - The points centroid.
 */

/**
 * 将点拟合成平面.
 * @param {Array} points 输入的点集, 二维数组,每一个点为1行,至少应该输入3个点.
 * @returns {FittedPlane} 包含 plane 和 centroid 两个属性.
 */
export function planeFromPoints(points: any): any {
  const centroid = points
    .reduce(
      (a: any, b: any) => {
        return a.map((val: any, idx: any) => val + b[idx])
      },
      [0, 0, 0]
    )
    .map((val: any) => val / points.length)
  const cenPoints = points.map((item: any) => item.map((val: any, idx: any) => val - centroid[idx]))
  const uvq = SVD(cenPoints)
  const minPIdx = uvq.q.indexOf(Math.min.apply(Math, uvq.q))
  const pNorm = uvq.v.map((item) => item[minPIdx])
  return {
    plane: [
      pNorm[0],
      pNorm[1],
      pNorm[2],
      -pNorm[0] * centroid[0] - pNorm[1] * centroid[1] - pNorm[2] * centroid[2],
    ],
    centroid,
  }
}

/**
 * 计算点集到平面距离的平均值
 * @param {Array} points 输入的点集, 二维数组,每一个点为1行,至少应该输入3个点.
 * @param {Array} plane 输入的平面参数.
 * @returns {Number} 点到平面距离的平均值.
 */
export function calError(points: Array<any>, plane: Array<any>): any {
  const num = points.map((item) => {
    return Math.abs(item[0] * plane[0] + item[1] * plane[1] + item[2] * plane[2] + plane[3])
  })
  const normalVector = new Vector3(plane[0], plane[1], plane[2])
  const den = normalVector.length()
  const err = num.map((item) => item / den)
  return err.reduce((a, b) => a + b) / err.length
}

/**
 * @typedef {Object} FittedGround
 * @property {Array} planeParam - The plane parameter array.
 * @property {Array} xyzMean - The mean of x,y,z.
 * @property {Array} xyzMax - The max of x,y,z.
 * @property {Array} xyzMin - The min of x,y,z.
 * @property {Number} errorMean - The points to plane error mean.
 * @property {THREE.Quaternion} quaternion - The quaternion of euler.
 * @property {THREE.Euler} euler - The euler that rotate the normal vector to z aixs(radian).
 * @property {Number} caliZ - The -z value of rotating plane to (0,0,0).
 * @property {THREE.Matrix4} matrix4 - The transformation matrix represent caliZ and quaternion.
 */

/**
 * Fitting ground plane.
 * @param {Array} groundPoints The ground points, shape is (n,3).
 * @param {boolean} isDown 是否朝下安装.
 * @returns {FittedGround} The fitting result.
 */
export function fittingGround(groundPoints: any, isDown = false) {
  const fittedGround = {
    planeParam: [],
    xyzMean: 0,
    xyzMax: 0,
    xyzMin: 0,
    errorMean: 0,
    quaternion: null,
    euler: {
      x: 0,
      y: 0,
      z: 0,
    },
    caliZ: 0,
    matrix4: [],
  }
  const groundPlane = planeFromPoints(groundPoints)
  fittedGround.planeParam = groundPlane.plane
  fittedGround.xyzMean = groundPlane.centroid
  fittedGround.xyzMax = groundPoints.reduce((a: any, b: any) =>
    a.map((val: any, idx: any) => Math.max(val, b[idx]))
  )
  fittedGround.xyzMin = groundPoints.reduce((a: any, b: any) =>
    a.map((val: any, idx: any) => Math.min(val, b[idx]))
  )
  fittedGround.errorMean = calError(groundPoints, fittedGround.planeParam)

  const groundNorm = new Vector3(
    fittedGround.planeParam[0],
    fittedGround.planeParam[1],
    fittedGround.planeParam[2]
  )
  if ((isDown && groundNorm.z > 0) || (!isDown && groundNorm.z < 0)) {
    // 朝下安装需要保证法向量和 -z 轴之间为锐角
    // 朝上安装保证法向量和 z 轴之间为锐角
    groundNorm.x = -groundNorm.x
    groundNorm.y = -groundNorm.y
    groundNorm.z = -groundNorm.z
  }
  fittedGround.quaternion = new Quaternion().setFromUnitVectors(
    groundNorm.normalize(),
    new Vector3(0, 0, 1)
  )
  fittedGround.euler = new Euler().setFromQuaternion(fittedGround.quaternion)
  const groundCentroid = new Vector3(
    fittedGround.xyzMean[0],
    fittedGround.xyzMean[1],
    fittedGround.xyzMean[2]
  )
  const gcRotated = groundCentroid.applyQuaternion(fittedGround.quaternion)
  fittedGround.caliZ = -gcRotated.z
  fittedGround.matrix4 = new Matrix4().compose(
    new Vector3(0, 0, fittedGround.caliZ),
    fittedGround.quaternion,
    new Vector3(1, 1, 1)
  )
  return fittedGround
}

/**
 * 计算三个平面的交点, 这里假设它们总是会相交的.
 * @param {Array} p1 第一个平面参数.
 * @param {Array} p2 第二个平面参数.
 * @param {Array} p3 第三个平面参数.
 * @returns {THREE.Vector3} 三个平面交点.
 */
function ThreePlaneIntersection(p1: any, p2: any, p3: any) {
  const a = new Matrix3()
  a.set(...p1.slice(0, 3), ...p2.slice(0, 3), ...p3.slice(0, 3))
  const b = new Vector3(-p1[3], -p2[3], -p3[3])
  const aInv = a.invert()
  const res = b.applyMatrix3(aInv)
  return res
}

/**
 * @typedef {Object} Plane
 * @property {Array} param - The plane param.
 * @property {Array} xyzMean - The mean of x,y,z.
 * @property {Array} xyzMax - The max of x,y,z.
 * @property {Array} xyzMin - The min of x,y,z.
 * @property {Number} errorMean - The points to plane error mean.
 */

/**
 * @typedef {Object} FittedTarget
 * @property {Plane} side11 - The target1 side1.
 * @property {Plane} side12 - The target1 side2.
 * @property {THREE.Vector3} crossPoint1 - The cross point of side11, side12 and ground.
 * @property {Plane} side21 - The target2 side1.
 * @property {Plane} side21 - The target2 side2.
 * @property {THREE.Vector3} crossPoint2 - The cross point of side21, side22 and ground.
 * @property {Array} caliXyz - The calibration of x,y,z.
 * @property {THREE.Quaternion} quaternion - The calibration Quaternion.
 * @property {THREE.Euler} euler - The calibration euler(radian).
 * @property {THREE.Matrix4} matrix4 - The calibration transform matrix.
 */

/**
 * Fitting target.
 * @param {Array} side12Points The target1 side1 points, shape is (n,3).
 * @param {Array} side12Points The target1 side2 points, shape is (n,3).
 * @param {Array} pos1 The target1 position in [x,y] format.
 * @param {Array} side22Points The target2 side1 points, shape is (n,3).
 * @param {Array} side22Points The target2 side2 points, shape is (n,3).
 * @param {Array} pos2 The target2 position in [x,y] format.
 * @param {FittedGround} fittedGround The ground fitted result.
 *
 * @returns {FittedTarget} The fitted target.
 */
interface sideType {
  param: Array<any>
  xyzMean: Array<any>
  xyzMax: Array<any>
  xyzMin: Array<any>
  errorMean: number
}
interface fittedGroundType {
  caliXyz: Array<number>
  crossPoint1: any
  crossPoint2: any
  euler: any
  matrix4: any
  quaternion: any
  side11: sideType
  side12: sideType
  side21: sideType
  side22: sideType
}
export const fittingTarget = (
  side11Points: any,
  side12Points: any,
  pos1: any,
  side21Points: any,
  side22Points: any,
  pos2: any,
  fittedGround: any
): fittedGroundType => {
  const fittedTarget: fittedGroundType = {
    caliXyz: [],
    crossPoint1: null,
    crossPoint2: null,
    euler: null,
    matrix4: null,
    quaternion: null,
    side11: { param: [], xyzMean: [], xyzMax: [], xyzMin: [], errorMean: 0 },
    side12: { param: [], xyzMean: [], xyzMax: [], xyzMin: [], errorMean: 0 },
    side21: { param: [], xyzMean: [], xyzMax: [], xyzMin: [], errorMean: 0 },
    side22: { param: [], xyzMean: [], xyzMax: [], xyzMin: [], errorMean: 0 },
  }

  // 拟合目标1第一个面
  const side11PlaneParam = planeFromPoints(side11Points)
  const side11Plane = {
    param: [],
    xyzMean: [],
    xyzMax: [],
    xyzMin: [],
    errorMean: 0,
  }
  side11Plane.param = side11PlaneParam.plane
  side11Plane.xyzMean = side11PlaneParam.centroid
  side11Plane.xyzMax = side11Points.reduce((a: any, b: any) =>
    a.map((val: any, idx: any) => Math.max(val, b[idx]))
  )
  side11Plane.xyzMin = side11Points.reduce((a: any, b: any) =>
    a.map((val: any, idx: any) => Math.min(val, b[idx]))
  )
  side11Plane.errorMean = calError(side11Points, side11Plane.param)
  fittedTarget.side11 = side11Plane

  // 拟合目标1第二个面
  const side12PlaneParam = planeFromPoints(side12Points)
  const side12Plane = {
    param: [],
    xyzMean: [],
    xyzMax: [],
    xyzMin: [],
    errorMean: 0,
  }
  side12Plane.param = side12PlaneParam.plane
  side12Plane.xyzMean = side12PlaneParam.centroid
  side12Plane.xyzMax = side12Points.reduce((a: any, b: any) =>
    a.map((val: any, idx: any) => Math.max(val, b[idx]))
  )
  side12Plane.xyzMin = side12Points.reduce((a: any, b: any) =>
    a.map((val: any, idx: any) => Math.min(val, b[idx]))
  )
  side12Plane.errorMean = calError(side12Points, side12Plane.param)
  fittedTarget.side12 = side12Plane

  // 目标1三个平面的交点
  const crossPoint = ThreePlaneIntersection(
    fittedGround.planeParam,
    side11Plane.param,
    side12Plane.param
  )
  const crossPointTransfered = crossPoint.clone().applyMatrix4(fittedGround.matrix4)
  fittedTarget.crossPoint1 = crossPoint

  // 拟合目标2第一个面
  const side21PlaneParam = planeFromPoints(side21Points)
  const side21Plane = {
    param: [],
    xyzMean: [],
    xyzMax: [],
    xyzMin: [],
    errorMean: 0,
  }
  side21Plane.param = side21PlaneParam.plane
  side21Plane.xyzMean = side21PlaneParam.centroid
  side21Plane.xyzMax = side21Points.reduce((a: any, b: any) =>
    a.map((val: any, idx: any) => Math.max(val, b[idx]))
  )
  side21Plane.xyzMin = side21Points.reduce((a: any, b: any) =>
    a.map((val: any, idx: any) => Math.min(val, b[idx]))
  )
  side21Plane.errorMean = calError(side21Points, side21Plane.param)
  fittedTarget.side21 = side21Plane

  // 拟合目标2第二个面
  const side22PlaneParam = planeFromPoints(side22Points)
  const side22Plane = {
    param: [],
    xyzMean: [],
    xyzMax: [],
    xyzMin: [],
    errorMean: 0,
  }
  side22Plane.param = side22PlaneParam.plane
  side22Plane.xyzMean = side22PlaneParam.centroid
  side22Plane.xyzMax = side22Points.reduce((a: any, b: any) =>
    a.map((val: any, idx: any) => Math.max(val, b[idx]))
  )
  side22Plane.xyzMin = side22Points.reduce((a: any, b: any) =>
    a.map((val: any, idx: any) => Math.min(val, b[idx]))
  )
  side22Plane.errorMean = calError(side22Points, side22Plane.param)
  fittedTarget.side22 = side22Plane

  // 目标2三个平面的交点
  const crossPoint2 = ThreePlaneIntersection(
    fittedGround.planeParam,
    side21Plane.param,
    side22Plane.param
  )
  const crossPoint2Transfered = crossPoint2.clone().applyMatrix4(fittedGround.matrix4)
  fittedTarget.crossPoint2 = crossPoint2

  // 根据交点和设定参数计算变换参数
  const finalV1 = crossPoint2Transfered.clone().sub(crossPointTransfered).normalize()
  const finalV2 = new Vector3(pos2[0] - pos1[0], pos2[1] - pos1[1], 0).normalize()
  const quat2 = new Quaternion().setFromUnitVectors(finalV1, finalV2)
  // const finalQuat = fittedGround.quaternion.clone().multiply(quat2)
  const finalQuat = quat2.clone().multiply(fittedGround.quaternion)
  const crossPointFinalRot = crossPoint.clone().applyQuaternion(finalQuat)
  const finalOffset = new Vector3(pos1[0], pos1[1], 0).sub(crossPointFinalRot)
  const finalEuler = new Euler().setFromQuaternion(finalQuat)

  // 设置其他参数
  fittedTarget.caliXyz = [finalOffset.x, finalOffset.y, finalOffset.z]
  fittedTarget.quaternion = finalQuat
  fittedTarget.euler = finalEuler
  fittedTarget.matrix4 = new Matrix4().compose(finalOffset, finalQuat, new Vector3(1, 1, 1))
  return fittedTarget
}

export default {
  fittingGround,
  fittingTarget,
}
