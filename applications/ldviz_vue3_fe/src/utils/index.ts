import { Vector3 } from 'three'
import { RegionBoxParamType } from '@/store/types/region_stat'

/**
 * 去抖函数。
 *
 * 将函数封装到一个延迟执行的定时器回调中，如果在定时器触发前执行多次，会自动取消之前的调用。
 * @param {Callable} fn 可调用对象。
 * @param {Number} delay 调用的延迟时间。
 * @returns 延迟调用的函数。
 */
export function debounce(fn: () => void, delay: number) {
  // 通过闭包缓存一个定时器 id
  let timer: number | null = null
  // 将 debounce 处理结果当作函数返回
  // 触发事件回调时执行这个返回函数
  return function (...args: any) {
    // 如果已经设定过定时器就清空上一次的定时器
    if (timer) clearTimeout(timer)

    // 开始设定一个新的定时器，定时器结束后执行传入的函数 fn
    timer = window.setTimeout(() => {
      // @ts-ignore
      fn.apply(this, args)
    }, delay)
  }
}

// 判断本地浏览器的大小端
export const isBigEndian = (() => {
  const array = new Uint8Array(4)
  const view = new Uint32Array(array.buffer)
  return !((view[0] = 1) & array[0])
})()

/**
 * 生成一个随机颜色
 */
export function getRandomColor() {
  const letters = '0123456789ABCDEF'
  let color = '#'
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)]
  }
  return color
}

/**
 * 是否统计矩形框的点
 * @param {{x: number, y: number, z: number}} tempV3 统计的点
 * @param {Array<{xMin: number, xMax: number, yMin: number, yMax: number, zMin: number, zMax: number, visible: boolean, statistics: boolean}>} boxList 统计的区域选择框
 * @return true 如果这个点在这些矩形框里 否则返回 false
 */
export function statisticalData(tempV3: Vector3, boxList: RegionBoxParamType[]) {
  let inRegion = false
  for (let i = 0; i < boxList.length; i++) {
    if (!boxList[i].visible) {
      continue
    }
    if (boxList[i].statistics) {
      if (inRegion) {
        continue
      }
      if (
        tempV3.x >= boxList[i].xMin &&
        tempV3.x <= boxList[i].xMax &&
        tempV3.y >= boxList[i].yMin &&
        tempV3.y <= boxList[i].yMax &&
        tempV3.z >= boxList[i].zMin &&
        tempV3.z <= boxList[i].zMax
      ) {
        inRegion = true
      }
    } else {
      if (
        tempV3.x >= boxList[i].xMin &&
        tempV3.x <= boxList[i].xMax &&
        tempV3.y >= boxList[i].yMin &&
        tempV3.y <= boxList[i].yMax &&
        tempV3.z >= boxList[i].zMin &&
        tempV3.z <= boxList[i].zMax
      ) {
        return false
      }
    }
  }
  return inRegion
}

/** 计算数组的标准差 */
export function calStdev(myArr: number[]) {
  const n = myArr.length
  const mean = myArr.reduce((a, b) => a + b) / n
  return Math.sqrt(myArr.map((x) => Math.pow(x - mean, 2)).reduce((a, b) => a + b) / n)
}

// 获取浏览器缓存的值
export function getLocalStorage(key: string) {
  if (!key) return null
  const valueString = localStorage.getItem(key)
  if (valueString === 'undefined' || valueString === null) return null
  try {
    return JSON.parse(valueString)
  } catch {
    return valueString
  }
}

/**
 * 按首字母排序
 * @param arr 需要排序的数组
 * @returns 排序后的数组
 */
export function sortByFirst(arr: any) {
  // 使用比较函数按首字母排序
  if (!arr) return []
  arr.sort(function (a: any, b: any) {
    // 将字符串转换为小写以确保不区分大小写
    const firstLetterA = typeof a === 'string' ? a.toLowerCase()[0] : a.toString().toLowerCase()[0]
    const firstLetterB = typeof b === 'string' ? b.toLowerCase()[0] : b.toString().toLowerCase()[0]

    if (firstLetterA < firstLetterB) {
      return -1
    } else if (firstLetterA > firstLetterB) {
      return 1
    } else {
      return 0
    }
  })
  return arr
}

/***
 *
 * 将 unint8Array类型的数据转换成base64格式的图像URL
 *
 */
export function uint8ArrayToBase64(bin_data: Uint8Array): string {
  let binaryString = ''
  for (let i = 0; i < bin_data.length; i++) {
    binaryString += String.fromCharCode(bin_data[i])
  }
  return `data:image/jpeg;base64,${btoa(binaryString)}`
}
