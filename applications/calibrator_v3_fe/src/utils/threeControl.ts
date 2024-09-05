import * as THREE from 'three'

/**
 * 将 matrix4 数组转换为位置和欧拉角表示的 tf 参数.
 * @param {Array<Array<number>>} matrix4 二维数组, 其中 matrix4[0] 为第一行.
 * @returns 转换后的 tf 参数, 包含 x,y,z,roll,pitch,yaw. 角度为角度制.
 */
export function matrix4ToTf(matrix4: number[][]) {
  const threeMat4 = new THREE.Matrix4().set(
    // @ts-ignore
    ...matrix4[0],
    ...matrix4[1],
    ...matrix4[2],
    ...matrix4[3]
  )
  const threePos = new THREE.Vector3()
  const quaternion = new THREE.Quaternion()
  const threeScale = new THREE.Vector3()
  threeMat4.decompose(threePos, quaternion, threeScale)
  const euler = new THREE.Euler().setFromQuaternion(quaternion)
  return {
    x: threePos.x,
    y: threePos.y,
    z: threePos.z,
    roll: THREE.MathUtils.radToDeg(euler.x),
    pitch: THREE.MathUtils.radToDeg(euler.y),
    yaw: THREE.MathUtils.radToDeg(euler.z),
  }
}
