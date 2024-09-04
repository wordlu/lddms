//

// 机动车类别枚举
const motorVehicleItems = ['car', 'medium_truck', 'big_truck']
// 非机动车类别枚举
const nonMotorVehiclItems = ['cyclist', 'pedestrian']
// 判断该物体是否为机动车
export const isMotorVehicleItems = (label: string) => {
  return motorVehicleItems.includes(label)
}
// 判断该物体是否为非机动车
export const isNonVehicleItems = (label: string) => {
  return nonMotorVehiclItems.includes(label)
}
